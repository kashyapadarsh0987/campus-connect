import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader } from '../components/ui';

const SUBJECT_SUGGESTIONS = [
  'DSA',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Machine Learning',
  'Generative AI',
  'Web Development',
  'Programming',
  'Mathematics',
  'Physics',
  'Electronics',
  'Control Systems',
];

const TIPS = [
  'Write a clear, specific title (what exactly are you stuck on?).',
  'Add what you already tried, so people can help faster.',
  'Mention the language, topic or chapter if it matters.',
  'Keep one question per post.',
];

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

function PostDoubt() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await API.post('/doubts', {
        title: formData.title.trim(),
        description: formData.description.trim(),
        subject: formData.subject.trim()
      });
      navigate(`/doubts/${res.data.doubt._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post doubt. Please try again.');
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
          to post a doubt.
        </p>
      </div>
    );
  }

  const subjectEmpty = formData.subject.trim() === '';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Ask a Doubt"
        subtitle="Describe your question clearly and get help from fellow students."
      />

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {error && (
            <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-5">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="title" className="text-sm font-medium text-slate-700">
                  Title
                </label>
                <span className="text-xs text-slate-400">{formData.title.length}/150</span>
              </div>
              <input
                id="title"
                type="text"
                name="title"
                placeholder="e.g. Difference between SQL and MySQL"
                value={formData.title}
                onChange={handleChange}
                maxLength={150}
                autoComplete="off"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                Subject <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="subject"
                type="text"
                name="subject"
                list="subject-suggestions"
                placeholder="Choose a subject or leave blank"
                value={formData.subject}
                onChange={handleChange}
                autoComplete="off"
                className={inputClass}
              />
              <datalist id="subject-suggestions">
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>

              <div
                className={`mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${
                  subjectEmpty ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <span className="font-bold">AI</span>
                <span>
                  {subjectEmpty
                    ? 'Leave this blank and our AI will pick the best subject for your doubt.'
                    : `Your doubt will be posted under "${formData.subject.trim()}".`}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="description" className="text-sm font-medium text-slate-700">
                  Description
                </label>
                <span className="text-xs text-slate-400">{formData.description.length} characters</span>
              </div>
              <textarea
                id="description"
                name="description"
                placeholder="Explain your doubt in detail. What have you tried so far?"
                value={formData.description}
                onChange={handleChange}
                required
                className={`${inputClass} min-h-[160px] resize-y`}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-2">
              <Link
                to="/doubts"
                className="px-6 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold text-center hover:bg-slate-100 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition"
              >
                {submitting ? 'Posting...' : 'Post Doubt'}
              </button>
            </div>
          </form>
        </div>

        {/* Tips */}
        <aside className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:sticky lg:top-24">
          <h3 className="text-base font-semibold text-slate-900">Tips for a good doubt</h3>
          <ul className="mt-4 space-y-3">
            {TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-sm text-slate-600">
                <svg className="h-5 w-5 text-indigo-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {tip}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default PostDoubt;