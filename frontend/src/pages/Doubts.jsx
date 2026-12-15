import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader, EmptyState, CardSkeleton, ErrorBox, subjectColor } from '../components/ui';
import { DoubtsArt } from '../components/FeatureArt';

const DAY = 24 * 60 * 60 * 1000;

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

function isNew(dateString) {
  const t = new Date(dateString).getTime();
  return !Number.isNaN(t) && Date.now() - t < DAY;
}

function truncate(text, max = 150) {
  const t = text || '';
  return t.length > max ? `${t.slice(0, max).trim()}...` : t;
}

const askButtonLight = (
  <Link
    to="/post-doubt"
    className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white text-indigo-700 text-sm font-semibold shadow-sm hover:bg-indigo-50 transition"
  >
    Ask a Doubt
  </Link>
);

const askButtonSolid = (
  <Link
    to="/post-doubt"
    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 transition"
  >
    Ask a Doubt
  </Link>
);

function Doubts() {
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All');
  const [sort, setSort] = useState('newest');

  const fetchDoubts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/doubts');
      setDoubts(res.data);
    } catch (err) {
      console.error('Error fetching doubts:', err);
      setError('Could not load doubts. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoubts();
  }, [fetchDoubts]);

  const subjects = useMemo(() => {
    const counts = {};
    doubts.forEach((d) => {
      if (d.subject) counts[d.subject] = (counts[d.subject] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [doubts]);

  const topAskers = useMemo(() => {
    const counts = {};
    doubts.forEach((d) => {
      const n = d.postedBy?.name;
      if (n) counts[n] = (counts[n] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [doubts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    let list = doubts.filter((d) => {
      const matchSubject = subject === 'All' || d.subject === subject;
      const matchQuery =
        !q ||
        [d.title, d.description, d.subject, d.postedBy?.name].some((v) =>
          (v || '').toLowerCase().includes(q)
        );
      return matchSubject && matchQuery;
    });

    if (sort === 'unanswered') {
      list = list.filter((d) => (d.answersCount ?? 0) === 0);
    }
    if (sort === 'answers') {
      list = [...list].sort((a, b) => (b.answersCount ?? 0) - (a.answersCount ?? 0));
    }
    return list;
  }, [doubts, query, subject, sort]);

  const clearFilters = () => {
    setQuery('');
    setSubject('All');
    setSort('newest');
  };

  const hasFilters = query.trim() !== '' || subject !== 'All' || sort !== 'newest';

  const unansweredCount = doubts.filter((d) => (d.answersCount ?? 0) === 0).length;
  const answeredCount = doubts.length - unansweredCount;
  const showAside = !loading && !error && doubts.length > 0;
  const maxSubjectCount = subjects.length ? subjects[0][1] : 1;

  const headerStats =
    loading || error
      ? undefined
      : [
          { label: 'Total doubts', value: doubts.length },
          { label: 'Answered', value: answeredCount },
          { label: 'Waiting', value: unansweredCount },
        ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Doubts"
        subtitle="Ask questions and help fellow students with answers."
        action={askButtonLight}
        Art={DoubtsArt}
        stats={headerStats}
      />

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Main column */}
        <div className={showAside ? 'lg:col-span-2 min-w-0' : 'lg:col-span-3 min-w-0'}>
          {loading ? (
            <CardSkeleton count={4} />
          ) : error ? (
            <ErrorBox message={error} onRetry={fetchDoubts} />
          ) : doubts.length === 0 ? (
            <EmptyState
              title="No doubts yet"
              text="Be the first to ask a question and start the discussion."
              action={askButtonSolid}
            />
          ) : (
            <>
              {/* Search + sort */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by title, subject or name"
                    autoComplete="off"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  />
                </div>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort doubts"
                  className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="newest">Newest first</option>
                  <option value="answers">Most answers</option>
                  <option value="unanswered">Unanswered only</option>
                </select>
              </div>

              {/* Subject chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSubject('All')}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                    subject === 'All'
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                      : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  All ({doubts.length})
                </button>
                {subjects.map(([name, count]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSubject(name)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                      subject === name
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {name} ({count})
                  </button>
                ))}
              </div>

              <p className="mt-5 mb-3 text-sm text-slate-500">
                Showing {filtered.length} of {doubts.length} doubts
              </p>

              {filtered.length === 0 ? (
                <EmptyState
                  title="No matching doubts"
                  text="Try a different search or clear the filters."
                  action={
                    hasFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
                      >
                        Clear filters
                      </button>
                    )
                  }
                />
              ) : (
                <div className="space-y-4">
                  {filtered.map((doubt) => {
                    const answers = doubt.answersCount ?? 0;
                    const name = doubt.postedBy?.name || 'Unknown';
                    const when = timeAgo(doubt.createdAt);
                    const color = subjectColor(doubt.subject);
                    const answerWord = answers === 1 ? 'answer' : 'answers';

                    return (
                      <Link
                        key={doubt._id}
                        to={`/doubts/${doubt._id}`}
                        className={`group flex gap-5 bg-white border border-slate-200 border-l-4 ${color.border} rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition`}
                      >
                        {/* Answer count box */}
                        <div
                          className={`hidden sm:flex w-20 shrink-0 flex-col items-center justify-center rounded-xl py-3 ${
                            answers > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <span className="text-2xl font-bold leading-none">{answers}</span>
                          <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide">
                            {answerWord}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-2">
                            <h3 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-700 transition break-words">
                              {doubt.title}
                            </h3>
                            {isNew(doubt.createdAt) && (
                              <span className="mt-1 shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                NEW
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm text-slate-600 leading-relaxed break-words">
                            {truncate(doubt.description)}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                            {doubt.subject && (
                              <span className={`${color.badge} px-2.5 py-1 rounded-full font-semibold`}>
                                {doubt.subject}
                              </span>
                            )}
                            <span
                              className={`sm:hidden px-2.5 py-1 rounded-full font-semibold ${
                                answers > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {answers > 0 ? `${answers} ${answerWord}` : 'No answers yet'}
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                                {name.charAt(0).toUpperCase()}
                              </span>
                              {name}
                            </span>
                            {when && <span>{when}</span>}
                          </div>
                        </div>

                        <svg
                          className="hidden sm:block h-5 w-5 self-center text-slate-300 group-hover:text-indigo-500 transition"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M7.3 14.7a1 1 0 010-1.4L10.6 10 7.3 6.7a1 1 0 111.4-1.4l4 4a1 1 0 010 1.4l-4 4a1 1 0 01-1.4 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </Link>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        {showAside && (
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white shadow-sm">
              <h3 className="font-semibold">Help someone today</h3>
              <p className="mt-1 text-sm text-indigo-100">
                {unansweredCount > 0
                  ? `${unansweredCount} ${unansweredCount === 1 ? 'doubt is' : 'doubts are'} waiting for an answer.`
                  : 'Every doubt has an answer. Great job, community!'}
              </p>
              {unansweredCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSort('unanswered');
                    setSubject('All');
                    setQuery('');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-white text-indigo-700 text-sm font-semibold hover:bg-indigo-50 transition"
                >
                  Show unanswered
                </button>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Popular subjects</h3>
              <ul className="mt-4 space-y-3">
                {subjects.slice(0, 5).map(([name, count]) => {
                  const color = subjectColor(name);
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => setSubject(name)}
                        className="w-full text-left group"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-700 group-hover:text-indigo-700 transition truncate pr-2">
                            {name}
                          </span>
                          <span className="text-slate-500">{count}</span>
                        </div>
                        <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${color.dot}`}
                            style={{ width: `${Math.max(8, (count / maxSubjectCount) * 100)}%` }}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {topAskers.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">Top askers</h3>
                <ul className="mt-4 space-y-3">
                  {topAskers.map(([name, count], i) => (
                    <li key={name} className="flex items-center gap-3">
                      <span className="h-9 w-9 shrink-0 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                        {name.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-800 truncate">{name}</p>
                        <p className="text-xs text-slate-500">
                          {count} {count === 1 ? 'doubt' : 'doubts'}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-slate-300">#{i + 1}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default Doubts;