import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader } from '../components/ui';
import { PlacementsArt } from '../components/FeatureArt';
import { isValidEmail } from '../utils/validators';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

const REASONS = [
  'Your story can save juniors months of confusion.',
  'Share what you studied, the rounds and the mistakes to avoid.',
  'Mention the role and package so others know what to aim for.',
  'Add contact details only if you are happy to guide others.',
];

function Field({ id, label, optional, hint, counter, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label} {optional && <span className="text-slate-400 font-normal">(optional)</span>}
        </label>
        {counter && <span className="text-xs text-slate-400">{counter}</span>}
      </div>
      {children}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function SectionTitle({ number, title, text }) {
  return (
    <div className="flex items-start gap-3">
      <span className="h-7 w-7 shrink-0 rounded-full bg-indigo-600 text-white text-sm font-bold flex items-center justify-center">
        {number}
      </span>
      <div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {text && <p className="text-sm text-slate-500">{text}</p>}
      </div>
    </div>
  );
}

function PostPlacement() {
  const [formData, setFormData] = useState({
    companyName: '',
    role: '',
    package: '',
    strategy: '',
    batchYear: '',
    contactEmail: '',
    linkedinUrl: '',
    showContact: false
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      ...formData,
      companyName: formData.companyName.trim(),
      role: formData.role.trim(),
      package: formData.package.trim(),
      batchYear: formData.batchYear.trim(),
      strategy: formData.strategy.trim(),
      contactEmail: formData.contactEmail.trim(),
      linkedinUrl: formData.linkedinUrl.trim()
    };

    if (!/^\d{4}$/.test(payload.batchYear)) {
      setError('Please enter the batch year as 4 digits, for example 2025.');
      return;
    }
    if (payload.contactEmail && !isValidEmail(payload.contactEmail)) {
      setError('Please enter a valid contact email (like name@example.com).');
      return;
    }
    if (payload.linkedinUrl && !/^https?:\/\//i.test(payload.linkedinUrl)) {
      setError('LinkedIn link must start with https:// (copy it from your LinkedIn profile).');
      return;
    }

    setSubmitting(true);
    try {
      await API.post('/placements', payload);
      navigate('/placements');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post placement story. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!localStorage.getItem('token')) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600">
          Please{' '}
          <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
            login
          </Link>{' '}
          to share your placement story.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Share Your Placement Story"
        subtitle="Help your juniors prepare better by sharing how you got placed."
        Art={PlacementsArt}
      />

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {error && (
            <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-6">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Company details */}
            <section className="space-y-5">
              <SectionTitle number="1" title="Company details" text="Where did you get placed?" />

              <Field id="companyName" label="Company name">
                <input
                  id="companyName"
                  type="text"
                  name="companyName"
                  placeholder="e.g. Infosys"
                  value={formData.companyName}
                  onChange={handleChange}
                  autoComplete="off"
                  required
                  className={inputClass}
                />
              </Field>

              <div className="grid sm:grid-cols-2 gap-5">
                <Field id="role" label="Role" optional>
                  <input
                    id="role"
                    type="text"
                    name="role"
                    placeholder="e.g. SDE Intern"
                    value={formData.role}
                    onChange={handleChange}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
                <Field id="package" label="Package" optional>
                  <input
                    id="package"
                    type="text"
                    name="package"
                    placeholder="e.g. 12 LPA"
                    value={formData.package}
                    onChange={handleChange}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field id="batchYear" label="Batch year" hint="Your passing out year, for example 2025.">
                <input
                  id="batchYear"
                  type="text"
                  inputMode="numeric"
                  name="batchYear"
                  placeholder="2025"
                  maxLength={4}
                  value={formData.batchYear}
                  onChange={handleChange}
                  autoComplete="off"
                  required
                  className={inputClass}
                />
              </Field>
            </section>

            {/* 2. Story */}
            <section className="space-y-5">
              <SectionTitle
                number="2"
                title="Your story"
                text="What helped you crack it? Be as specific as you can."
              />
              <Field
                id="strategy"
                label="Preparation strategy"
                counter={`${formData.strategy.length} characters`}
              >
                <textarea
                  id="strategy"
                  name="strategy"
                  placeholder="Which topics did you study? How many rounds were there? What would you do differently?"
                  value={formData.strategy}
                  onChange={handleChange}
                  required
                  className={`${inputClass} min-h-[180px] resize-y`}
                />
              </Field>
            </section>

            {/* 3. Contact */}
            <section className="space-y-5">
              <SectionTitle
                number="3"
                title="Contact (optional)"
                text="Let juniors reach out to you for guidance."
              />

              <label className="flex items-start gap-3 rounded-xl bg-indigo-50 p-4 cursor-pointer">
                <input
                  type="checkbox"
                  name="showContact"
                  checked={formData.showContact}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 accent-indigo-600"
                />
                <span className="text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Show my contact details on my story.</span>
                  <br />
                  Your email and LinkedIn appear only if this box is ticked.
                </span>
              </label>

              <div className="grid sm:grid-cols-2 gap-5">
                <Field id="contactEmail" label="Contact email" optional>
                  <input
                    id="contactEmail"
                    type="email"
                    name="contactEmail"
                    placeholder="name@example.com"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
                <Field id="linkedinUrl" label="LinkedIn link" optional>
                  <input
                    id="linkedinUrl"
                    type="text"
                    name="linkedinUrl"
                    placeholder="https://linkedin.com/in/your-name"
                    value={formData.linkedinUrl}
                    onChange={handleChange}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-2 border-t border-slate-100">
              <Link
                to="/placements"
                className="px-6 py-3 mt-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold text-center hover:bg-slate-100 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 mt-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition"
              >
                {submitting ? 'Posting...' : 'Share Story'}
              </button>
            </div>
          </form>
        </div>

        {/* Why share */}
        <aside className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:sticky lg:top-24">
          <h3 className="text-base font-semibold text-slate-900">Why share your story?</h3>
          <ul className="mt-4 space-y-3">
            {REASONS.map((r) => (
              <li key={r} className="flex items-start gap-3 text-sm text-slate-600">
                <svg className="h-5 w-5 text-indigo-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {r}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default PostPlacement;