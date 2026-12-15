const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (text) => String(text || '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

// Brevo ki HTTP API se email bhejta hai (Render free plan par SMTP block hai)
async function sendEmail({ to, subject, html, text }) {
  const apiKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.MAIL_FROM_EMAIL;
  const fromName = process.env.MAIL_FROM_NAME || 'Campus Connect';

  if (!apiKey || !fromEmail) {
    throw new Error('Email service is not configured (BREVO_API_KEY / MAIL_FROM_EMAIL missing)');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Brevo responded with ${res.status}: ${body.slice(0, 200)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

function template({ heading, name, intro, code, note }) {
  return `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" cellspacing="0" cellpadding="0" style="max-width:480px;width:100%;background:#ffffff;border-radius:12px;">
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 8px;font-size:18px;font-weight:bold;color:#4f46e5;">Campus Connect</p>
              <h1 style="margin:0 0 16px;font-size:22px;color:#0f172a;">${esc(heading)}</h1>
              <p style="margin:0 0 8px;font-size:15px;color:#334155;">Hi ${esc(name)},</p>
              <p style="margin:0;font-size:15px;color:#334155;">${esc(intro)}</p>
              <p style="margin:24px 0;padding:16px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#312e81;background:#eef2ff;border-radius:8px;">${esc(code)}</p>
              <p style="margin:0;font-size:13px;color:#64748b;">${esc(note)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendVerificationEmail(to, name, code) {
  const intro = 'Use this code to verify your email address and finish creating your account.';
  const note = 'The code expires in 10 minutes. If you did not sign up, you can ignore this email.';
  await sendEmail({
    to,
    subject: 'Your Campus Connect verification code',
    html: template({ heading: 'Verify your email', name, intro, code, note }),
    text: `Hi ${name}, your Campus Connect verification code is ${code}. It expires in 10 minutes.`,
  });
}

async function sendPasswordResetEmail(to, name, code) {
  const intro = 'Use this code to reset your password.';
  const note = 'The code expires in 10 minutes. If you did not ask for this, you can ignore this email. Your password will stay the same.';
  await sendEmail({
    to,
    subject: 'Your Campus Connect password reset code',
    html: template({ heading: 'Reset your password', name, intro, code, note }),
    text: `Hi ${name}, your Campus Connect password reset code is ${code}. It expires in 10 minutes.`,
  });
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };