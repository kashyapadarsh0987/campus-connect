import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { CardSkeleton, ErrorBox, subjectColor } from '../components/ui';
import {
  CampusScene,
  DashAsk,
  DashNotes,
  DashStory,
  DashExplore,
  DashTip,
  DashTrophy,
} from '../components/DashboardArt';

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

const time = (value) => new Date(value).getTime() || 0;

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// File ke URL se extension nikalo (jaise pdf, docx)
function fileExt(url) {
  try {
    const ext = new URL(url).pathname.split('.').pop();
    return ext && ext.length <= 5 ? ext.toLowerCase() : '';
  } catch {
    return '';
  }
}

function extStyle(ext) {
  if (ext === 'pdf') return 'bg-red-50 text-red-600';
  if (['doc', 'docx'].includes(ext)) return 'bg-blue-50 text-blue-600';
  if (['ppt', 'pptx'].includes(ext)) return 'bg-orange-50 text-orange-600';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'bg-emerald-50 text-emerald-600';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'bg-violet-50 text-violet-600';
  return 'bg-slate-100 text-slate-600';
}

const ICONS = {
  doubt: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  note: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  story: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
};

const TYPE = {
  doubt: { label: 'Doubt', tone: 'bg-teal-50 text-teal-600', path: ICONS.doubt },
  note: { label: 'Note', tone: 'bg-amber-50 text-amber-600', path: ICONS.note },
  story: { label: 'Story', tone: 'bg-rose-50 text-rose-600', path: ICONS.story },
};

const TILES = [
  { to: '/post-doubt', title: 'Ask a Doubt', text: 'Get help from seniors', Art: DashAsk, tone: 'from-teal-500 to-emerald-600' },
  { to: '/notes', title: 'Share Notes', text: 'Upload study material', Art: DashNotes, tone: 'from-amber-400 to-orange-500' },
  { to: '/post-placement', title: 'Share a Story', text: 'Help your juniors', Art: DashStory, tone: 'from-rose-500 to-pink-600' },
  { to: '/doubts', title: 'Explore Doubts', text: 'Help someone today', Art: DashExplore, tone: 'from-sky-500 to-blue-600' },
];

const TIPS = [
  'Search before you ask. Your doubt may already have an answer.',
  'A clear title gets answered faster. Say exactly what you are stuck on.',
  'Share your notes after exams. Your juniors will thank you.',
  'Read placement stories early. Preparation works best when it starts months ahead.',
  'Explain the why in your answers, not just the what.',
];

function Icon({ path, tone, size = 'h-10 w-10' }) {
  return (
    <span className={`${size} shrink-0 rounded-xl flex items-center justify-center ${tone}`}>
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
      </svg>
    </span>
  );
}

function SectionCard({ title, subtitle, action, children }) {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm">
      <div className="flex items-start justify-between gap-4 px-6 pt-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="p-6 pt-4">{children}</div>
    </section>
  );
}

function MiniEmpty({ text, to, label }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
      <p className="text-sm text-slate-600">{text}</p>
      {to && (
        <Link
          to={to}
          className="mt-3 inline-block rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition"
        >
          {label}
        </Link>
      )}
    </div>
  );
}

const viewAll = (to) => (
  <Link to={to} className="text-sm font-semibold text-teal-700 hover:underline">
    View all
  </Link>
);

function Dashboard() {
  const [user] = useState(readUser);
  const [doubts, setDoubts] = useState([]);
  const [notes, setNotes] = useState([]);
  const [stories, setStories] = useState([]);
  const [failed, setFailed] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [d, n, p] = await Promise.allSettled([
      API.get('/doubts'),
      API.get('/notes'),
      API.get('/placements'),
    ]);

    const list = (result) =>
      result.status === 'fulfilled' && Array.isArray(result.value.data) ? result.value.data : [];

    setDoubts(list(d));
    setNotes(list(n));
    setStories(list(p));

    const problems = [];
    if (d.status === 'rejected') problems.push('doubts');
    if (n.status === 'rejected') problems.push('notes');
    if (p.status === 'rejected') problems.push('placement stories');
    setFailed(problems);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const userId = user?.id;
  const firstName = (user?.name || 'there').trim().split(' ')[0];

  const mine = useMemo(() => {
    if (!userId) return { doubts: [], notes: [], stories: [] };
    return {
      doubts: doubts.filter((d) => d.postedBy?._id === userId),
      notes: notes.filter((n) => n.uploadedBy?._id === userId),
      stories: stories.filter((s) => s.postedBy?._id === userId),
    };
  }, [doubts, notes, stories, userId]);

  const answersReceived = mine.doubts.reduce((sum, d) => sum + (d.answersCount ?? 0), 0);
  const unansweredCount = doubts.filter((d) => (d.answersCount ?? 0) === 0).length;

  // Dusron ke wo doubts jinka koi answer nahi aaya
  const needsHelp = useMemo(
    () =>
      doubts
        .filter((d) => (d.answersCount ?? 0) === 0 && d.postedBy?._id !== userId)
        .sort((a, b) => time(b.createdAt) - time(a.createdAt))
        .slice(0, 5),
    [doubts, userId]
  );

  const latestNotes = useMemo(
    () => [...notes].sort((a, b) => time(b.createdAt) - time(a.createdAt)).slice(0, 3),
    [notes]
  );

  const spotlight = useMemo(
    () => [...stories].sort((a, b) => time(b.createdAt) - time(a.createdAt)).slice(0, 2),
    [stories]
  );

  const feed = useMemo(() => {
    const items = [
      ...doubts.map((d) => ({
        type: 'doubt',
        id: d._id,
        title: d.title,
        meta: d.subject,
        by: d.postedBy?.name,
        at: d.createdAt,
        to: `/doubts/${d._id}`,
      })),
      ...notes.map((n) => ({
        type: 'note',
        id: n._id,
        title: n.title,
        meta: n.subject,
        by: n.uploadedBy?.name,
        at: n.createdAt,
        to: '/notes',
      })),
      ...stories.map((s) => ({
        type: 'story',
        id: s._id,
        title: `${s.companyName || 'Company'}${s.role ? ` - ${s.role}` : ''}`,
        meta: s.batchYear ? `Batch ${s.batchYear}` : '',
        by: s.postedBy?.name,
        at: s.createdAt,
        to: '/placements',
      })),
    ];
    return items.sort((a, b) => time(b.at) - time(a.at)).slice(0, 6);
  }, [doubts, notes, stories]);

  const trending = useMemo(() => {
    const counts = {};
    [...doubts, ...notes].forEach((item) => {
      if (item.subject) counts[item.subject] = (counts[item.subject] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [doubts, notes]);

  const maxTrending = trending.length ? trending[0][1] : 1;
  const allFailed = failed.length === 3;
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const stats = [
    { to: '/doubts', label: 'Doubts asked', value: doubts.length, accent: 'border-t-teal-500', num: 'text-teal-700' },
    { to: '/notes', label: 'Notes shared', value: notes.length, accent: 'border-t-amber-400', num: 'text-amber-600' },
    { to: '/placements', label: 'Placement stories', value: stories.length, accent: 'border-t-rose-500', num: 'text-rose-600' },
    { to: '/doubts', label: 'Waiting for answers', value: unansweredCount, accent: 'border-t-sky-500', num: 'text-sky-600' },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-teal-900 text-white">
        <div className="pointer-events-none absolute -top-32 -left-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
          <defs>
            <pattern id="dash-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="#ffffff" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dash-dots)" />
        </svg>

        <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-24 grid lg:grid-cols-5 gap-10 items-center">
          <div className="lg:col-span-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-100 ring-1 ring-white/15">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              {today}
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              {greeting()}, <span className="text-amber-300">{firstName}</span>
            </h1>
            <p className="mt-3 text-lg text-slate-300 max-w-xl">
              Your campus in one place. Learn, share and grow together with your fellow students.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/post-doubt"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-amber-400 text-slate-900 text-sm font-bold shadow-lg shadow-amber-500/20 hover:bg-amber-300 transition"
              >
                Ask a Doubt
              </Link>
              <Link
                to="/notes"
                className="inline-flex items-center px-6 py-3 rounded-xl border border-white/30 text-white text-sm font-semibold hover:bg-white/10 transition"
              >
                Browse Notes
              </Link>
            </div>

            {!loading && !allFailed && unansweredCount > 0 && (
              <Link
                to="/doubts"
                className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm text-slate-200 ring-1 ring-white/15 hover:bg-white/15 transition"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                {unansweredCount} {unansweredCount === 1 ? 'doubt is' : 'doubts are'} waiting for an answer. Can you help?
              </Link>
            )}
          </div>

          <div className="hidden lg:block lg:col-span-2">
            <div className="rounded-3xl bg-white/10 p-2 ring-1 ring-white/20 shadow-2xl">
              <CampusScene />
            </div>
          </div>
        </div>
      </section>

      {/* Quick action tiles (hero ke upar overlap) */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 -mt-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {TILES.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${t.tone} p-5 text-white shadow-lg hover:-translate-y-1 hover:shadow-xl transition`}
            >
              <h3 className="text-lg font-bold leading-tight">{t.title}</h3>
              <p className="mt-1 text-sm text-white/85">{t.text}</p>
              <div className="mt-2 ml-auto w-24 sm:w-28 group-hover:scale-105 transition">
                <t.Art />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Errors */}
        {!loading && allFailed && (
          <ErrorBox
            message="Could not load your dashboard. Please check your connection and try again."
            onRetry={fetchAll}
          />
        )}
        {!loading && !allFailed && failed.length > 0 && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <span>Some data could not be loaded: {failed.join(', ')}.</span>
            <button type="button" onClick={fetchAll} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {/* Stat cards */}
        {!allFailed && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading
              ? [0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
                ))
              : stats.map((s) => (
                  <Link
                    key={s.label}
                    to={s.to}
                    className={`bg-white rounded-2xl border border-slate-200 border-t-4 ${s.accent} p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition`}
                  >
                    <p className={`text-3xl font-bold leading-none ${s.num}`}>{s.value}</p>
                    <p className="mt-2 text-sm text-slate-500">{s.label}</p>
                  </Link>
                ))}
          </div>
        )}

        {loading ? (
          <div className="mt-8">
            <CardSkeleton count={3} />
          </div>
        ) : (
          !allFailed && (
            <div className="mt-8 grid lg:grid-cols-3 gap-8 items-start">
              {/* Main column */}
              <div className="lg:col-span-2 min-w-0 space-y-8">
                <SectionCard
                  title="Needs your help"
                  subtitle="Doubts that are still waiting for an answer"
                  action={viewAll('/doubts')}
                >
                  {needsHelp.length === 0 ? (
                    <MiniEmpty text="Every doubt has an answer right now. Great job, community!" />
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {needsHelp.map((d) => {
                        const color = subjectColor(d.subject);
                        return (
                          <li key={d._id}>
                            <Link to={`/doubts/${d._id}`} className="flex items-center justify-between gap-4 py-3 group">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="h-9 w-9 shrink-0 rounded-full bg-slate-900 text-white text-sm font-bold flex items-center justify-center">
                                  {(d.postedBy?.name || '?').trim().charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                  <p className="font-medium text-slate-900 group-hover:text-teal-700 transition break-words">
                                    {d.title}
                                  </p>
                                  <p className="mt-0.5 text-xs text-slate-500">
                                    {d.postedBy?.name || 'Unknown'}
                                    {d.createdAt && ` · ${timeAgo(d.createdAt)}`}
                                  </p>
                                </div>
                              </div>
                              {d.subject && (
                                <span className={`${color.badge} shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold`}>
                                  {d.subject}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </SectionCard>

                <SectionCard
                  title="Latest notes"
                  subtitle="Fresh study material from your campus"
                  action={viewAll('/notes')}
                >
                  {latestNotes.length === 0 ? (
                    <MiniEmpty text="No notes shared yet. Be the first!" to="/notes" label="Upload a note" />
                  ) : (
                    <div className="grid sm:grid-cols-3 gap-4">
                      {latestNotes.map((n) => {
                        const ext = fileExt(n.fileUrl);
                        const color = subjectColor(n.subject);
                        return (
                          <Link
                            key={n._id}
                            to="/notes"
                            className="group rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-teal-300 transition"
                          >
                            <div
                              className={`h-12 w-12 rounded-xl flex items-center justify-center text-xs font-bold uppercase ${extStyle(ext)}`}
                            >
                              {ext || 'file'}
                            </div>
                            <p className="mt-3 font-semibold text-slate-900 group-hover:text-teal-700 transition line-clamp-2">
                              {n.title}
                            </p>
                            {n.subject && (
                              <span className={`${color.badge} mt-2 inline-block px-2.5 py-1 rounded-full text-xs font-semibold`}>
                                {n.subject}
                              </span>
                            )}
                            <p className="mt-2 text-xs text-slate-500 truncate">
                              by {n.uploadedBy?.name || 'Unknown'}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </SectionCard>

                <SectionCard
                  title="Placement spotlight"
                  subtitle="Learn from seniors who got placed"
                  action={viewAll('/placements')}
                >
                  {spotlight.length === 0 ? (
                    <MiniEmpty text="No placement stories yet." to="/post-placement" label="Share your story" />
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {spotlight.map((s) => {
                        const company = s.companyName || 'Company';
                        const color = subjectColor(company);
                        return (
                          <Link
                            key={s._id}
                            to="/placements"
                            className="group flex items-start gap-4 rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-rose-300 transition"
                          >
                            <span
                              className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center text-xl font-bold ${color.badge}`}
                            >
                              {company.trim().charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 group-hover:text-rose-600 transition truncate">
                                {company}
                              </p>
                              {s.role && <p className="text-sm text-slate-600 truncate">{s.role}</p>}
                              <div className="mt-2 flex flex-wrap gap-2">
                                {s.batchYear && (
                                  <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                                    Batch {s.batchYear}
                                  </span>
                                )}
                                {s.package && (
                                  <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                                    {s.package}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </SectionCard>

                <SectionCard title="Recent activity" subtitle="What is new on campus">
                  {feed.length === 0 ? (
                    <MiniEmpty text="Nothing here yet. Ask a doubt, upload a note or share a story to get started." />
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {feed.map((item) => (
                        <li key={`${item.type}-${item.id}`}>
                          <Link to={item.to} className="flex items-center gap-4 py-3 group">
                            <Icon path={TYPE[item.type].path} tone={TYPE[item.type].tone} />
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-slate-900 group-hover:text-teal-700 transition truncate">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500 truncate">
                                {TYPE[item.type].label}
                                {item.meta && ` · ${item.meta}`}
                                {item.by && ` · by ${item.by}`}
                              </p>
                            </div>
                            {item.at && <span className="shrink-0 text-xs text-slate-400">{timeAgo(item.at)}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </SectionCard>

                {/* Promo banner */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-400/10" />
                  <div className="relative flex flex-col sm:flex-row items-center gap-6">
                    <div className="flex-1 text-center sm:text-left">
                      <h3 className="text-xl font-bold">Be the reason a junior gets placed</h3>
                      <p className="mt-2 text-sm text-slate-300">
                        Share how you prepared. Your story can save someone months of confusion.
                      </p>
                      <Link
                        to="/post-placement"
                        className="mt-5 inline-flex px-5 py-2.5 rounded-lg bg-amber-400 text-slate-900 text-sm font-bold hover:bg-amber-300 transition"
                      >
                        Share your story
                      </Link>
                    </div>
                    <div className="w-32 shrink-0">
                      <DashTrophy />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <aside className="space-y-5 lg:sticky lg:top-24">
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="relative h-24 bg-gradient-to-r from-teal-600 via-emerald-500 to-amber-400">
                    <div className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/20" />
                    <div className="pointer-events-none absolute left-10 -bottom-10 h-24 w-24 rounded-full bg-white/10" />
                  </div>
                  <div className="px-6 pb-6">
                    <div className="-mt-8 flex items-end justify-between">
                      <span className="h-16 w-16 rounded-full bg-slate-900 text-white text-2xl font-bold ring-4 ring-white flex items-center justify-center">
                        {(user?.name || '?').trim().charAt(0).toUpperCase()}
                      </span>
                      {user?.role === 'admin' && (
                        <span className="mb-1 bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          ADMIN
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-semibold text-slate-900 truncate">{user?.name || 'Student'}</p>
                    {user?.email && <p className="text-xs text-slate-500 truncate">{user.email}</p>}

                    <h3 className="mt-5 text-sm font-semibold text-slate-900">Your activity</h3>
                    <dl className="mt-3 space-y-3">
                      {[
                        ['Doubts asked', mine.doubts.length, 'bg-teal-500'],
                        ['Answers received', answersReceived, 'bg-emerald-500'],
                        ['Notes shared', mine.notes.length, 'bg-amber-500'],
                        ['Stories shared', mine.stories.length, 'bg-rose-500'],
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
                </div>

                {trending.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-900">Trending subjects</h3>
                    <ul className="mt-4 space-y-3">
                      {trending.map(([name, count]) => {
                        const color = subjectColor(name);
                        return (
                          <li key={name}>
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-medium text-slate-700 truncate pr-2">{name}</span>
                              <span className="text-slate-500">{count}</span>
                            </div>
                            <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${color.dot}`}
                                style={{ width: `${Math.max(8, (count / maxTrending) * 100)}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-white shadow-sm">
                  <div className="w-24">
                    <DashTip />
                  </div>
                  <h3 className="mt-2 font-bold">Tip of the day</h3>
                  <p className="mt-1 text-sm text-white/90">{tip}</p>
                </div>
              </aside>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Dashboard;