import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader, EmptyState, CardSkeleton, ErrorBox, subjectColor } from '../components/ui';
import { LostFoundArt } from '../components/LostFoundArt';
import LocationMap from '../components/LocationMap';

const CATEGORIES = [
  'Electronics',
  'Books & Notes',
  'Stationery',
  'Clothing & Bags',
  'ID & Cards',
  'Keys',
  'Bottle & Lunchbox',
  'Other',
];

// Do not crash if the saved user JSON is broken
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

function formatDay(dateString) {
  const d = new Date(dateString);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

// Only show photos served over https
const safeImage = (url) => (/^https:\/\//i.test(url || '') ? url : '');

function ItemImage({ item, className }) {
  const [failed, setFailed] = useState(false);
  const src = safeImage(item.imageUrl);

  if (!src || failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400`}
      >
        <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={item.title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${className} object-cover`}
    />
  );
}

function TypeBadge({ type }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold text-white shadow ${
        type === 'lost' ? 'bg-red-600' : 'bg-emerald-600'
      }`}
    >
      {type === 'lost' ? 'LOST' : 'FOUND'}
    </span>
  );
}

function Avatar({ name, size = 'h-6 w-6' }) {
  return (
    <span
      className={`${size} shrink-0 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center`}
    >
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

function PinIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

const headerActions = (
  <div className="flex flex-wrap gap-3">
    <Link
      to="/lost-found/new?type=lost"
      className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white text-indigo-700 text-sm font-semibold shadow-sm hover:bg-indigo-50 transition"
    >
      I lost something
    </Link>
    <Link
      to="/lost-found/new?type=found"
      className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition"
    >
      I found something
    </Link>
  </div>
);

function LostFound() {
  const currentUser = readUser();

  const [typeFilter, setTypeFilter] = useState('all');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('open');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // The search runs 0.4 seconds after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/lostfound', {
        params: {
          type: typeFilter === 'all' ? undefined : typeFilter,
          category: category === 'All' ? undefined : category,
          status,
          search: query || undefined,
          page,
          limit: 12,
        },
      });
      setData(res.data);
    } catch (err) {
      console.error('Error loading lost and found:', err);
      setError('Could not load items. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, category, status, query, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Pressing Escape closes the popup
  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (e) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const canManage = (item) =>
    Boolean(currentUser) && (currentUser.id === item.postedBy?._id || currentUser.role === 'admin');

  const updateStatus = async (item, next) => {
    setBusy(true);
    try {
      await API.patch(`/lostfound/${item._id}/status`, { status: next });
      notify('success', next === 'resolved' ? 'Marked as returned. Great news!' : 'Item reopened.');
      setSelected(null);
      await load();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Could not update the item.');
    } finally {
      setBusy(false);
    }
  };

  const runDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      await API.delete(`/lostfound/${confirmDelete._id}`);
      notify('success', 'The item was deleted.');
      setConfirmDelete(null);
      setSelected(null);
      await load();
    } catch (err) {
      setConfirmDelete(null);
      notify('error', err.response?.data?.message || 'Could not delete the item.');
    } finally {
      setBusy(false);
    }
  };

  const copyContact = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('error', 'Could not copy. Please select the text and copy it.');
    }
  };

  const items = data?.items || [];
  const counts = data?.counts;
  const hasFilters = typeFilter !== 'all' || category !== 'All' || query !== '';

  const headerStats =
    counts && !error
      ? [
          { label: 'Lost, still looking', value: counts.lost },
          { label: 'Found, waiting for owner', value: counts.found },
          { label: 'Returned', value: counts.resolved },
        ]
      : undefined;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Lost & Found"
        subtitle="Lost something on campus? Found something? Help every item find its way home."
        action={headerActions}
        Art={LostFoundArt}
        stats={headerStats}
      />

      {toast && (
        <div
          className={`fixed top-20 right-6 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg border ${
            toast.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
          role="status"
        >
          {toast.message}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
          <div className="inline-flex self-start rounded-lg bg-slate-200/70 p-1">
            {[
              ['all', 'All'],
              ['lost', 'Lost'],
              ['found', 'Found'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => changeFilter(setTypeFilter)(key)}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition ${
                  typeFilter === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 lg:w-2/3">
            <div className="relative flex-1">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by item or place, e.g. earbuds, library"
                autoComplete="off"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            <div className="inline-flex self-start rounded-lg bg-slate-200/70 p-1">
              {[
                ['open', 'Active'],
                ['resolved', 'Returned'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => changeFilter(setStatus)(key)}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition ${
                    status === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {['All', ...CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => changeFilter(setCategory)(c)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                category === c
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                  : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="mt-6">
          {loading && !data ? (
            <CardSkeleton count={3} />
          ) : error ? (
            <ErrorBox message={error} onRetry={load} />
          ) : items.length === 0 ? (
            <EmptyState
              title={hasFilters ? 'No matching items' : status === 'open' ? 'Nothing here yet' : 'No returned items yet'}
              text={
                hasFilters
                  ? 'Try a different search or clear the filters.'
                  : 'If you lost or found something on campus, post it here so the right person can see it.'
              }
              action={
                hasFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter('all');
                      setCategory('All');
                      setSearch('');
                      setQuery('');
                      setPage(1);
                    }}
                    className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
                  >
                    Clear filters
                  </button>
                ) : (
                  <Link
                    to="/lost-found/new"
                    className="inline-flex px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
                  >
                    Post an item
                  </Link>
                )
              }
            />
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-500">
                Showing {items.length} of {data.total} items
              </p>
              <div className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-5 ${loading ? 'opacity-60' : ''}`}>
                {items.map((item) => {
                  const color = subjectColor(item.category);
                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setSelected(item)}
                      className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition"
                    >
                      <div className="relative">
                        <ItemImage item={item} className="h-44 w-full" />
                        <span className="absolute left-3 top-3">
                          <TypeBadge type={item.type} />
                        </span>
                        {Number.isFinite(item.geo?.lat) && (
                          <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-indigo-700 shadow">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            Map
                          </span>
                        )}
                        {item.status === 'resolved' && (
                          <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-bold text-white">
                            RETURNED
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700 transition break-words">
                          {item.title}
                        </h3>
                        <span className={`${color.badge} mt-2 inline-block px-2.5 py-1 rounded-full text-xs font-semibold`}>
                          {item.category}
                        </span>
                        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
                          <PinIcon />
                          <span className="truncate">{item.location}</span>
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.type === 'lost' ? 'Lost' : 'Found'} on {formatDay(item.eventDate)}
                        </p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                          <Avatar name={item.postedBy?.name} />
                          <span className="truncate">{item.postedBy?.name || 'Unknown'}</span>
                          <span className="text-slate-300">·</span>
                          <span className="shrink-0">{timeAgo(item.createdAt)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {data.pages > 1 && (
                <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
                  <span>
                    Page {data.page} of {data.pages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={data.page <= 1}
                      className="px-4 py-2 rounded-lg border border-slate-300 bg-white font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={data.page >= data.pages}
                      className="px-4 py-2 rounded-lg border border-slate-300 bg-white font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Detail popup */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <ItemImage item={selected} className="h-64 w-full" />
              <span className="absolute left-4 top-4">
                <TypeBadge type={selected.type} />
              </span>
              {selected.status === 'resolved' && (
                <span className="absolute left-4 top-14 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-bold text-white">
                  RETURNED
                </span>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute right-3 top-3 h-9 w-9 rounded-full bg-white/90 text-slate-700 shadow flex items-center justify-center hover:bg-white transition"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <h2 className="text-xl font-bold text-slate-900 break-words">{selected.title}</h2>
              <span
                className={`${subjectColor(selected.category).badge} mt-2 inline-block px-2.5 py-1 rounded-full text-xs font-semibold`}
              >
                {selected.category}
              </span>

              {selected.description && (
                <p className="mt-4 text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                  {selected.description}
                </p>
              )}

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-slate-500">Where</dt>
                  <dd className="font-medium text-slate-800 break-words">{selected.location}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-slate-500">{selected.type === 'lost' ? 'Lost on' : 'Found on'}</dt>
                  <dd className="font-medium text-slate-800">{formatDay(selected.eventDate)}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-slate-500">Posted by</dt>
                  <dd className="font-medium text-slate-800">
                    {selected.postedBy?.name || 'Unknown'}
                    <span className="font-normal text-slate-400"> · {timeAgo(selected.createdAt)}</span>
                  </dd>
                </div>
              </dl>

              {Number.isFinite(selected.geo?.lat) && Number.isFinite(selected.geo?.lng) && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {selected.type === 'lost' ? 'Last seen location' : 'Found at (location on map)'}
                  </p>
                  <LocationMap
                    lat={selected.geo.lat}
                    lng={selected.geo.lng}
                    accuracy={selected.geo.accuracy}
                  />
                </div>
              )}

              <div className="mt-5 rounded-xl bg-indigo-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Contact</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900 break-all">{selected.contactInfo}</p>
                  <button
                    type="button"
                    onClick={() => copyContact(selected.contactInfo)}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Stay safe</p>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  <li>Meet in a public place on campus, like the library or canteen.</li>
                  <li>Before handing over an item, ask the person to describe something only the owner would know.</li>
                </ul>
              </div>

              {canManage(selected) && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {selected.status === 'open' ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus(selected, 'resolved')}
                      className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold transition"
                    >
                      {selected.type === 'lost' ? 'Mark as found' : 'Mark as returned'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus(selected, 'open')}
                      className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60 transition"
                    >
                      Reopen
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmDelete(selected)}
                    className="px-5 py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 disabled:opacity-60 transition"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/50 flex items-center justify-center px-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !busy && setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-slate-900">Delete this post?</h3>
            <p className="mt-2 text-sm text-slate-600">
              "{confirmDelete.title}" and its photo will be removed permanently. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={busy}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={runDelete}
                disabled={busy}
                className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold transition"
              >
                {busy ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LostFound;