const MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];

const SYSTEM_PROMPT = `You classify college student doubts into one subject.
Reply with ONLY the subject name (1 to 3 words). No quotes, no full stop, no explanation.
Pick from this list when it fits: DSA, DBMS, Operating Systems, Computer Networks, Machine Learning, Generative AI, Control Systems, Mathematics, Physics, Electronics, Web Development, Programming, Cyber Security, Cloud Computing.
If none fits, invent a short proper subject name.
NEVER reply with "General", "Other" or "Unknown". Always pick the closest subject, even if the text is short or vague.`;

// Keyword fallback: internet ke bina, turant chalta hai
const RULES = [
  ['Generative AI', ['rag', 'llm', 'gpt', 'chatgpt', 'prompt', 'generative', 'transformer', 'langchain', 'embedding', 'vector database', 'fine-tuning']],
  ['Machine Learning', ['machine learning', 'neural network', 'deep learning', 'regression', 'classification', 'clustering', 'overfitting', 'gradient', 'svm', 'cnn', 'rnn']],
  ['DBMS', ['dbms', 'sql', 'mysql', 'postgres', 'postgresql', 'mongodb', 'nosql', 'normalization', 'normalisation', 'database', 'er diagram', 'acid', 'indexing', 'join']],
  ['DSA', ['dsa', 'array', 'linked list', 'stack', 'queue', 'tree', 'graph', 'sorting', 'binary search', 'recursion', 'dynamic programming', 'time complexity', 'hashing', 'heap', 'algorithm']],
  ['Operating Systems', ['operating system', 'os', 'deadlock', 'scheduling', 'semaphore', 'paging', 'virtual memory', 'kernel', 'mutex', 'thread', 'process management']],
  ['Computer Networks', ['computer network', 'tcp', 'udp', 'ip address', 'http', 'https', 'dns', 'osi', 'router', 'subnet', 'routing', 'protocol']],
  ['Control Systems', ['control system', 'transfer function', 'step response', 'pid', 'laplace', 'bode', 'root locus', 'feedback', 'stability']],
  ['Web Development', ['html', 'css', 'javascript', 'react', 'node', 'express', 'frontend', 'backend', 'api', 'django', 'flask']],
  ['Programming', ['python', 'java', 'pointer', 'oop', 'object oriented', 'inheritance', 'polymorphism', 'c++']],
  ['Mathematics', ['calculus', 'matrix', 'integral', 'derivative', 'probability', 'statistics', 'linear algebra', 'differential', 'algebra', 'trigonometry']],
  ['Physics', ['physics', 'newton', 'quantum', 'optics', 'thermodynamics', 'electromagnetic', 'waves']],
  ['Electronics', ['transistor', 'diode', 'amplifier', 'op-amp', 'circuit', 'digital electronics', 'logic gate', 'flip flop']],
  ['Cyber Security', ['security', 'encryption', 'cryptography', 'hacking', 'malware', 'firewall']],
  ['Cloud Computing', ['docker', 'kubernetes', 'aws', 'devops', 'cloud', 'git']],
].map(([subject, words]) => ({
  subject,
  regex: new RegExp(`\\b(${words.join('|')})s?\\b`, 'i'),
}));

function keywordSubject(title, description) {
  const text = `${title || ''} ${description || ''}`;
  const match = RULES.find((rule) => rule.regex.test(text));
  return match ? match.subject : null;
}

async function askGroq(model, title, description) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 20,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Title: ${title}\nDescription: ${description || ''}` },
        ],
      }),
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`Groq ${model} responded with ${res.status}`);

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return null;

    const cleaned = text.replace(/["'.]/g, '').slice(0, 40).trim();
    if (/^(general|other|unknown)$/i.test(cleaned)) return null;
    return cleaned;
  } finally {
    clearTimeout(timer);
  }
}

async function suggestSubject(title, description) {
  for (const model of MODELS) {
    try {
      const subject = await askGroq(model, title, description);
      if (subject) return subject;
    } catch (error) {
      console.error('Subject suggestion failed:', error.message);
    }
  }
  return null;
}

module.exports = { suggestSubject, keywordSubject };