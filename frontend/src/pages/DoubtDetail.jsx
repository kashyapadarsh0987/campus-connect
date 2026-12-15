import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import { CardSkeleton, EmptyState, ErrorBox, subjectColor } from '../components/ui';

function timeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  if (Number.isNaN(diff)) return '';
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return new Date(dateString).toLocaleDateString();
}

// user JSON kharab ho to bhi app crash na ho
function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function Avatar({ name, size = 'h-9 w-9', ring = false }) {
  return (
    <span
      className={`${size} shrink-0 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center ${
        ring ? 'ring-2 ring-white/60' : ''
      }`}
    >
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

const ANSWER_TIPS = [
  'Explain the why, not just the what.',
  'Add a small example if it helps.',
  'Be kind. Everyone is learning.',
];

function DoubtDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doubt, setDoubt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [related, setRelated] = useState([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [posting, setPosting] = useState(false);
  const [confirm, setConfirm] = useState(null); // { type: 'doubt' | 'answer', id }
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const currentUser = readUser();
  const loggedIn = Boolean(localStorage.getItem('token'));

  const fetchData = useCallback(async () => {
    try {
      const doubtRes = await API.get(`/doubts/${id}`);
      setDoubt(doubtRes.data);

      const answersRes = await API.get(`/answers/${id}`);
      setAnswers(answersRes.data);
      setLoadError('');
    } catch (err) {
      console.error('Error fetching doubt details:', err);
      setLoadError(
        err.response?.status === 404
          ? 'This doubt no longer exists.'
          : 'Could not load this doubt. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    window.scrollTo(0, 0);
    fetchData();
  }, [fetchData]);

  // Usi subject ke doosre doubts (sidebar ke liye). Fail ho to chupchap ignore
  useEffect(() => {
    if (!doubt?.subject) return undefined;
    let cancelled = false;
    API.get('/doubts')
      .then((res) => {
        if (cancelled) return;
        setRelated(
          res.data.filter((d) => d.subject === doubt.subject && d._id !== id).slice(0, 4)
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [doubt?.subject, id]);

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPosting(true);
    try {
      await API.post(`/answers/${id}`, { content: newAnswer.trim() });
      setNewAnswer('');
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post answer. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirm) return;
    setDeleting(true);
    setActionError('');
    try {
      if (confirm.type === 'doubt') {
        await API.delete(`/doubts/${id}`);
        navigate('/doubts');
        return;
      }
      await API.delete(`/answers/${confirm.id}`);
      setConfirm(null);
      await fetchData();
    } catch (err) {
      setConfirm(null);
      setActionError(err.response?.data?.message || `Failed to delete ${confirm.type}.`);
    } finally {
      setDeleting(false);
    }
  };

  const retry = () => {
    setLoading(true);
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <CardSkeleton count={2} />
        </div>
      </div>
    );
  }

  if (!doubt) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 py-8 space-y-4">
          <ErrorBox message={loadError} onRetry={retry} />
          <Link to="/doubts" className="inline-block text-sm font-semibold text-indigo-600 hover:underline">
            Back to doubts
          </Link>
        </div>
      </div>
    );
  }

  const canDeleteDoubt =
    currentUser && (currentUser.id === doubt.postedBy?._id || currentUser.role === 'admin');
  const posterName = doubt.postedBy?.name || 'Unknown';
  const color = subjectColor(doubt.subject);
  const answered = answers.length > 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      {/* Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative max-w-6xl mx-auto px-6 py-8">
          <Link
            to="/doubts"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-100 hover:text-white transition"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M12.7 5.3a1 1 0 010 1.4L9.4 10l3.3 3.3a1 1 0 11-1.4 1.4l-4-4a1 1 0 010-1.4l4-4a1 1 0 011.4 0z"
                clipRule="evenodd"
              />
            </svg>
            Back to doubts
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {doubt.subject && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                {doubt.subject}
              </span>
            )}
            <span className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <span className={`h-2 w-2 rounded-full ${answered ? 'bg-emerald-300' : 'bg-amber-300'}`} />
              {answered ? 'Answered' : 'Open'}
            </span>
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight leading-tight max-w-4xl break-words">
            {doubt.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-indigo-100">
            <span className="flex items-center gap-2">
              <Avatar name={posterName} ring />
              <span className="font-medium text-white">{posterName}</span>
            </span>
            {doubt.createdAt && <span>Asked {timeAgo(doubt.createdAt)}</span>}
            <span>
              {answers.length} {answers.length === 1 ? 'answer' : 'answers'}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#answer"
              className="inline-flex items-center px-5 py-2.5 rounded-lg bg-white text-indigo-700 text-sm font-semibold shadow-sm hover:bg-indigo-50 transition"
            >
              Write an answer
            </a>
            {canDeleteDoubt && (
              <button
                type="button"
                onClick={() => setConfirm({ type: 'doubt', id })}
                className="inline-flex items-center px-5 py-2.5 rounded-lg border border-white/40 text-white text-sm font-semibold hover:bg-red-500 hover:border-red-500 transition"
              >
                Delete doubt
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Main column */}
        <div className="lg:col-span-2 min-w-0 space-y-8">
          {actionError && (
            <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
              {actionError}
            </p>
          )}

          {/* Question */}
          <article
            className={`bg-white border border-slate-200 border-l-4 ${color.border} rounded-2xl p-6 sm:p-8 shadow-sm`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">The question</p>
            <p className="mt-3 text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
              {doubt.description}
            </p>
          </article>

          {/* Answers */}
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
              </h2>
            </div>

            <div className="mt-4">
              {answers.length === 0 ? (
                <EmptyState
                  title="No answers yet"
                  text="Be the first to help. A clear answer can save someone hours."
                  action={
                    <a
                      href="#answer"
                      className="inline-flex px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
                    >
                      Write the first answer
                    </a>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {answers.map((ans, index) => {
                    const name = ans.answeredBy?.name || 'Unknown';
                    const isOwn = currentUser && currentUser.id === ans.answeredBy?._id;
                    const canDelete = currentUser && (isOwn || currentUser.role === 'admin');

                    return (
                      <div
                        key={ans._id}
                        className="bg-white border border-slate-200 border-l-4 border-l-emerald-500 rounded-2xl p-6 shadow-sm"
                      >
                        <div className="flex items-start gap-4">
                          <Avatar name={name} size="h-11 w-11" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                <span className="font-semibold text-slate-900">{name}</span>
                                {isOwn && (
                                  <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    YOU
                                  </span>
                                )}
                                {ans.createdAt && (
                                  <span className="text-xs text-slate-400">{timeAgo(ans.createdAt)}</span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="text-xs font-semibold text-slate-300">#{index + 1}</span>
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirm({ type: 'answer', id: ans._id })}
                                    className="text-xs font-medium text-red-600 hover:text-red-700"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="mt-3 text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                              {ans.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Post an answer */}
          <section id="answer" className="scroll-mt-24 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-700 px-6 py-4">
              <h2 className="text-lg font-semibold text-white">Your answer</h2>
              <p className="text-sm text-indigo-100">Share what you know and help a fellow student.</p>
            </div>

            <div className="p-6">
              {error && (
                <p className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
                  {error}
                </p>
              )}

              {loggedIn ? (
                <form onSubmit={handleAnswerSubmit}>
                  <div className="flex items-start gap-4">
                    <Avatar name={currentUser?.name} size="h-11 w-11" />
                    <textarea
                      value={newAnswer}
                      onChange={(e) => setNewAnswer(e.target.value)}
                      placeholder="Write a clear, helpful answer..."
                      required
                      aria-label="Your answer"
                      className="flex-1 min-h-[140px] px-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition resize-y"
                    />
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 sm:pl-[3.75rem]">
                    {ANSWER_TIPS.map((t) => (
                      <li key={t} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        {t}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between sm:pl-[3.75rem]">
                    <span className="text-xs text-slate-400">{newAnswer.length} characters</span>
                    <button
                      type="submit"
                      disabled={posting || newAnswer.trim() === ''}
                      className="px-7 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition"
                    >
                      {posting ? 'Posting...' : 'Submit Answer'}
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-slate-600">
                  Please{' '}
                  <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                    login
                  </Link>{' '}
                  to post an answer.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900">About this doubt</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Asked by</dt>
                <dd className="font-medium text-slate-800">{posterName}</dd>
              </div>
              {doubt.createdAt && (
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Posted</dt>
                  <dd className="font-medium text-slate-800">{timeAgo(doubt.createdAt)}</dd>
                </div>
              )}
              {doubt.subject && (
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Subject</dt>
                  <dd>
                    <span className={`${color.badge} px-2.5 py-1 rounded-full text-xs font-semibold`}>
                      {doubt.subject}
                    </span>
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Answers</dt>
                <dd className="font-medium text-slate-800">{answers.length}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    answered ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {answered ? 'Answered' : 'Open'}
                </dd>
              </div>
            </dl>
          </div>

          {related.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">More in {doubt.subject}</h3>
              <ul className="mt-3 divide-y divide-slate-100">
                {related.map((r) => {
                  const count = r.answersCount ?? 0;
                  return (
                    <li key={r._id}>
                      <Link to={`/doubts/${r._id}`} className="block py-3 group">
                        <p className="text-sm font-medium text-slate-800 group-hover:text-indigo-700 transition break-words">
                          {r.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {count} {count === 1 ? 'answer' : 'answers'}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <Link
            to="/post-doubt"
            className="block rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white shadow-sm hover:shadow-lg transition"
          >
            <h3 className="font-semibold">Have a question too?</h3>
            <p className="mt-1 text-sm text-indigo-100">Ask your own doubt and get help from the community.</p>
            <span className="mt-4 inline-block px-4 py-2 rounded-lg bg-white text-indigo-700 text-sm font-semibold">
              Ask a Doubt
            </span>
          </Link>
        </aside>
      </div>

      {/* Delete confirmation */}
      {confirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !deleting && setConfirm(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-slate-900">Delete this {confirm.type}?</h3>
            <p className="mt-2 text-sm text-slate-600">
              {confirm.type === 'doubt'
                ? 'The doubt will be removed permanently.'
                : 'This answer will be removed permanently.'}{' '}
              This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                disabled={deleting}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold transition"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoubtDetail;