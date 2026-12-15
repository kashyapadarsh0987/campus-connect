import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader, EmptyState, CardSkeleton, ErrorBox, subjectColor } from '../components/ui';
import { PlacementsArt } from '../components/FeatureArt';

// user JSON kharab ho to bhi app crash na ho
function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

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

// Sirf http/https link hi khule (javascript: jaise links nahi)
function safeUrl(url) {
  return /^https?:\/\//i.test(url || '') ? url : '';
}

const STRATEGY_LIMIT = 260;

const shareButtonLight = (
  <Link
    to="/post-placement"
    className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white text-indigo-700 text-sm font-semibold shadow-sm hover:bg-indigo-50 transition"
  >
    Share Your Story
  </Link>
);

const shareButtonSolid = (
  <Link
    to="/post-placement"
    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 transition"
  >
    Share Your Story
  </Link>
);

const TIPS = [
  'Read how seniors prepared before you start.',
  'Reach out politely, mention what you want to ask.',
  'Share your own story once you get placed.',
];

function Placements() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [batch, setBatch] = useState('All');
  const [expanded, setExpanded] = useState({});
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const currentUser = readUser();

  const fetchStories = useCallback(async () => {
    try {
      const res = await API.get('/placements');
      setStories(res.data);
      setLoadError('');
    } catch (err) {
      console.error('Error fetching placement stories:', err);
      setLoadError('Could not load placement stories. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  const retry = () => {
    setLoading(true);
    fetchStories();
  };

  const confirmDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    setActionError('');
    try {
      await API.delete(`/placements/${confirmId}`);
      setConfirmId(null);
      await fetchStories();
    } catch (err) {
      setConfirmId(null);
      setActionError(err.response?.data?.message || 'Failed to delete story.');
    } finally {
      setDeleting(false);
    }
  };

  // Batch year chips (naya saal pehle)
  const batches = useMemo(() => {
    const counts = {};
    stories.forEach((s) => {
      if (s.batchYear) counts[s.batchYear] = (counts[s.batchYear] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [stories]);

  const companyCount = useMemo(
    () => new Set(stories.map((s) => (s.companyName || '').trim().toLowerCase()).filter(Boolean)).size,
    [stories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((s) => {
      const matchBatch = batch === 'All' || String(s.batchYear) === String(batch);
      const matchQuery =
        !q ||
        [s.companyName, s.role, s.postedBy?.name].some((v) => (v || '').toLowerCase().includes(q));
      return matchBatch && matchQuery;
    });
  }, [stories, query, batch]);

  const hasFilters = query.trim() !== '' || batch !== 'All';

  const headerStats =
    loading || loadError
      ? undefined
      : [
          { label: 'Stories shared', value: stories.length },
          { label: 'Companies', value: companyCount },
        ];

  const showAside = !loading && !loadError && stories.length > 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Placement Stories"
        subtitle="Learn from seniors who have been through the process and prepare with confidence."
        action={shareButtonLight}
        Art={PlacementsArt}
        stats={headerStats}
      />

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Main column */}
        <div className={showAside ? 'lg:col-span-2 min-w-0' : 'lg:col-span-3 min-w-0'}>
          {actionError && (
            <p className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
              {actionError}
            </p>
          )}

          {loading ? (
            <CardSkeleton count={3} />
          ) : loadError ? (
            <ErrorBox message={loadError} onRetry={retry} />
          ) : stories.length === 0 ? (
            <EmptyState
              title="No placement stories yet"
              text="Be the first to share how you got placed and help your juniors."
              action={shareButtonSolid}
            />
          ) : (
            <>
              {/* Search */}
              <div className="relative">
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
                  placeholder="Search by company, role or name"
                  autoComplete="off"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>

              {/* Batch chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBatch('All')}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                    batch === 'All'
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  All ({stories.length})
                </button>
                {batches.map(([year, count]) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => setBatch(year)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                      String(batch) === String(year)
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    Batch {year} ({count})
                  </button>
                ))}
              </div>

              <p className="mt-5 mb-3 text-sm text-slate-500">
                Showing {filtered.length} of {stories.length} stories
              </p>

              {filtered.length === 0 ? (
                <EmptyState
                  title="No matching stories"
                  text="Try a different search or clear the filters."
                  action={
                    hasFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setBatch('All');
                        }}
                        className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
                      >
                        Clear filters
                      </button>
                    )
                  }
                />
              ) : (
                <div className="space-y-4">
                  {filtered.map((story) => {
                    const company = story.companyName || 'Company';
                    const color = subjectColor(company);
                    const name = story.postedBy?.name || 'Unknown';
                    const when = timeAgo(story.createdAt);
                    const strategy = story.strategy || '';
                    const isLong = strategy.length > STRATEGY_LIMIT;
                    const isOpen = Boolean(expanded[story._id]);
                    const shownStrategy =
                      isLong && !isOpen ? `${strategy.slice(0, STRATEGY_LIMIT).trim()}...` : strategy;
                    const linkedin = safeUrl(story.linkedinUrl);
                    const showContact = story.showContact && (story.contactEmail || linkedin);
                    const canDelete =
                      currentUser &&
                      (currentUser.id === story.postedBy?._id || currentUser.role === 'admin');

                    return (
                      <div
                        key={story._id}
                        className={`bg-white border border-slate-200 border-l-4 ${color.border} rounded-xl p-6 shadow-sm hover:shadow-lg transition`}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`h-14 w-14 shrink-0 rounded-xl flex items-center justify-center text-xl font-bold ${color.badge}`}
                          >
                            {company.trim().charAt(0).toUpperCase()}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="text-lg font-semibold text-slate-900 break-words">
                                  {company}
                                </h3>
                                {story.role && (
                                  <p className="text-sm text-slate-600">{story.role}</p>
                                )}
                              </div>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmId(story._id)}
                                  className="shrink-0 text-xs font-medium text-red-600 hover:text-red-700"
                                >
                                  Delete
                                </button>
                              )}
                            </div>

                            <div className="mt-3 flex flex-wrap gap-2">
                              {story.batchYear && (
                                <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                                  Batch {story.batchYear}
                                </span>
                              )}
                              {story.package && (
                                <span className="bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                                  {story.package}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {strategy && (
                          <div className="mt-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                              Preparation strategy
                            </p>
                            <p className="mt-1 text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                              {shownStrategy}
                            </p>
                            {isLong && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpanded((prev) => ({ ...prev, [story._id]: !isOpen }))
                                }
                                className="mt-1 text-sm font-semibold text-indigo-600 hover:underline"
                              >
                                {isOpen ? 'Show less' : 'Read more'}
                              </button>
                            )}
                          </div>
                        )}

                        {showContact && (
                          <div className="mt-4 rounded-xl bg-indigo-50 p-4">
                            <p className="text-sm font-semibold text-indigo-800">Contact for guidance</p>
                            <div className="mt-2 flex flex-wrap gap-3">
                              {story.contactEmail && (
                                <a
                                  href={`mailto:${story.contactEmail}`}
                                  className="inline-flex items-center px-4 py-2 rounded-lg bg-white text-indigo-700 text-sm font-semibold border border-indigo-100 hover:bg-indigo-100 transition break-all"
                                >
                                  {story.contactEmail}
                                </a>
                              )}
                              {linkedin && (
                                <a
                                  href={linkedin}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
                                >
                                  LinkedIn Profile
                                </a>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3 text-sm text-slate-500">
                          <span className="h-7 w-7 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs">
                            {name.charAt(0).toUpperCase()}
                          </span>
                          <span>
                            Shared by <span className="font-medium text-slate-700">{name}</span>
                            {when && <span className="text-slate-400"> · {when}</span>}
                          </span>
                        </div>
                      </div>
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
              <h3 className="font-semibold">Got placed? Help your juniors</h3>
              <p className="mt-1 text-sm text-indigo-100">
                Share how you prepared. Your story can save someone months of confusion.
              </p>
              <Link
                to="/post-placement"
                className="mt-4 inline-block px-4 py-2 rounded-lg bg-white text-indigo-700 text-sm font-semibold hover:bg-indigo-50 transition"
              >
                Share Your Story
              </Link>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Snapshot</h3>
              <dl className="mt-4 space-y-3">
                {[
                  ['Stories shared', stories.length, 'bg-indigo-500'],
                  ['Companies', companyCount, 'bg-emerald-500'],
                  ['Batches', batches.length, 'bg-amber-500'],
                ].map(([label, value, dot]) => (
                  <div key={label} className="flex items-center justify-between text-sm">
                    <dt className="flex items-center gap-2 text-slate-600">
                      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                      {label}
                    </dt>
                    <dd className="font-semibold text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">How to use this page</h3>
              <ul className="mt-3 space-y-3">
                {TIPS.map((tip) => (
                  <li key={tip} className="flex items-start gap-2 text-sm text-slate-600">
                    <svg className="mt-0.5 h-4 w-4 text-indigo-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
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
            </div>
          </aside>
        )}
      </div>

      {/* Delete confirmation */}
      {confirmId && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !deleting && setConfirmId(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-slate-900">Delete this story?</h3>
            <p className="mt-2 text-sm text-slate-600">
              The placement story will be removed permanently. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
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

export default Placements;