import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader, EmptyState, CardSkeleton, ErrorBox, subjectColor } from '../components/ui';
import { NotesArt } from '../components/FeatureArt';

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

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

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

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// File ke URL se extension nikalo (jaise pdf, docx)
function fileExt(url) {
  try {
    const path = new URL(url).pathname;
    const ext = path.split('.').pop();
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

function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0); // file input ko reset karne ke liye
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const [activeSubject, setActiveSubject] = useState('All');
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const currentUser = readUser();
  const loggedIn = Boolean(localStorage.getItem('token'));

  const fetchNotes = useCallback(async () => {
    try {
      const res = await API.get('/notes');
      setNotes(res.data);
      setLoadError('');
    } catch (err) {
      console.error('Error fetching notes:', err);
      setLoadError('Could not load notes. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const retry = () => {
    setLoading(true);
    fetchNotes();
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!file) {
      setError('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('subject', subject.trim());
    formData.append('file', file);

    setUploading(true);
    try {
      await API.post('/notes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setTitle('');
      setSubject('');
      setFile(null);
      setFileKey((k) => k + 1);
      setSuccess('Note uploaded successfully.');
      await fetchNotes();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) setFile(dropped);
  };

  const confirmDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    setActionError('');
    try {
      await API.delete(`/notes/${confirmId}`);
      setConfirmId(null);
      await fetchNotes();
    } catch (err) {
      setConfirmId(null);
      setActionError(err.response?.data?.message || 'Failed to delete note.');
    } finally {
      setDeleting(false);
    }
  };

  const subjects = useMemo(() => {
    const counts = {};
    notes.forEach((n) => {
      if (n.subject) counts[n.subject] = (counts[n.subject] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      const matchSubject = activeSubject === 'All' || n.subject === activeSubject;
      const matchQuery =
        !q ||
        [n.title, n.subject, n.uploadedBy?.name].some((v) => (v || '').toLowerCase().includes(q));
      return matchSubject && matchQuery;
    });
  }, [notes, query, activeSubject]);

  const hasFilters = query.trim() !== '' || activeSubject !== 'All';

  const headerStats =
    loading || loadError
      ? undefined
      : [
          { label: 'Notes shared', value: notes.length },
          { label: 'Subjects', value: subjects.length },
        ];

  const uploadLink = (
    <a
      href="#upload"
      className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white text-indigo-700 text-sm font-semibold shadow-sm hover:bg-indigo-50 transition"
    >
      Upload a Note
    </a>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Notes"
        subtitle="Share study material and download notes from your campus community."
        action={uploadLink}
        Art={NotesArt}
        stats={headerStats}
      />

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Upload card (phone par sabse upar) */}
        <aside
          id="upload"
          className="order-first lg:order-last bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:sticky lg:top-24"
        >
          <h2 className="text-lg font-semibold text-slate-900">Upload a Note</h2>
          <p className="mt-1 text-sm text-slate-600">Help others by sharing your study material.</p>

          {error && (
            <p className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
              {error}
            </p>
          )}
          {success && (
            <p className="mt-4 bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg">
              {success}
            </p>
          )}

          {loggedIn ? (
            <form onSubmit={handleUpload} className="mt-5 space-y-4">
              <div>
                <label htmlFor="note-title" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Title
                </label>
                <input
                  id="note-title"
                  type="text"
                  placeholder="e.g. DBMS Unit 2 Notes"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoComplete="off"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="note-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Subject
                </label>
                <input
                  id="note-subject"
                  type="text"
                  list="note-subjects"
                  placeholder="Choose or type a subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  autoComplete="off"
                  required
                  className={inputClass}
                />
                <datalist id="note-subjects">
                  {SUBJECT_SUGGESTIONS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 mb-1.5">File</span>
                <label
                  htmlFor="note-file"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center text-center rounded-xl border-2 border-dashed px-4 py-6 cursor-pointer transition ${
                    dragging
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50'
                  }`}
                >
                  <svg className="h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1M16 8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  {file ? (
                    <>
                      <span className="mt-2 text-sm font-semibold text-slate-900 break-all">{file.name}</span>
                      <span className="text-xs text-slate-500">{formatSize(file.size)}</span>
                      <span className="mt-1 text-xs text-indigo-600">Click to change file</span>
                    </>
                  ) : (
                    <>
                      <span className="mt-2 text-sm font-medium text-slate-700">
                        Drag and drop a file here
                      </span>
                      <span className="text-xs text-slate-500">or click to browse</span>
                    </>
                  )}
                </label>
                <input
                  key={fileKey}
                  id="note-file"
                  type="file"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition"
              >
                {uploading ? 'Uploading...' : 'Upload Note'}
              </button>
            </form>
          ) : (
            <p className="mt-4 text-slate-600">
              Please{' '}
              <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                login
              </Link>{' '}
              to upload a note.
            </p>
          )}
        </aside>

        {/* Notes list */}
        <div className="lg:col-span-2 min-w-0">
          {actionError && (
            <p className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
              {actionError}
            </p>
          )}

          {loading ? (
            <CardSkeleton count={4} />
          ) : loadError ? (
            <ErrorBox message={loadError} onRetry={retry} />
          ) : notes.length === 0 ? (
            <EmptyState
              title="No notes yet"
              text="Be the first to share study material with your campus."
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
                  placeholder="Search by title, subject or name"
                  autoComplete="off"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>

              {/* Subject chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSubject('All')}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                    activeSubject === 'All'
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  All ({notes.length})
                </button>
                {subjects.map(([name, count]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setActiveSubject(name)}
                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                      activeSubject === name
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-300 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {name} ({count})
                  </button>
                ))}
              </div>

              <p className="mt-5 mb-3 text-sm text-slate-500">
                Showing {filtered.length} of {notes.length} notes
              </p>

              {filtered.length === 0 ? (
                <EmptyState
                  title="No matching notes"
                  text="Try a different search or clear the filters."
                  action={
                    hasFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setActiveSubject('All');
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
                  {filtered.map((note) => {
                    const ext = fileExt(note.fileUrl);
                    const name = note.uploadedBy?.name || 'Unknown';
                    const when = timeAgo(note.createdAt);
                    const color = subjectColor(note.subject);
                    const canDelete =
                      currentUser &&
                      (currentUser.id === note.uploadedBy?._id || currentUser.role === 'admin');

                    return (
                      <div
                        key={note._id}
                        className={`bg-white border border-slate-200 border-l-4 ${color.border} rounded-xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition`}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`h-14 w-14 shrink-0 rounded-xl flex items-center justify-center text-xs font-bold uppercase ${extStyle(ext)}`}
                          >
                            {ext || 'file'}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="text-lg font-semibold text-slate-900 break-words">
                                {note.title}
                              </h3>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmId(note._id)}
                                  className="shrink-0 text-xs font-medium text-red-600 hover:text-red-700"
                                >
                                  Delete
                                </button>
                              )}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                              {note.subject && (
                                <span className={`${color.badge} px-2.5 py-1 rounded-full font-medium`}>
                                  {note.subject}
                                </span>
                              )}
                              <span className="flex items-center gap-2">
                                <span className="h-6 w-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center">
                                  {name.charAt(0).toUpperCase()}
                                </span>
                                {name}
                              </span>
                              {when && <span>{when}</span>}
                            </div>

                            <a
                              href={note.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition"
                            >
                              View File
                              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M11 3a1 1 0 100 2h2.6l-6.3 6.3a1 1 0 101.4 1.4L15 6.4V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                                <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                              </svg>
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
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
            <h3 className="text-lg font-semibold text-slate-900">Delete this note?</h3>
            <p className="mt-2 text-sm text-slate-600">
              The note will be removed permanently. This action cannot be undone.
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

export default Notes;