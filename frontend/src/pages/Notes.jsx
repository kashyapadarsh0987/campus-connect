import { useState, useEffect } from 'react';
import API from '../api/axios';

function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  const fetchNotes = async () => {
    try {
      const res = await API.get('/notes');
      setNotes(res.data);
    } catch (err) {
      console.error('Error fetching notes:', err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('subject', subject);
    formData.append('file', file);

    setUploading(true);
    try {
      await API.post('/notes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setTitle('');
      setSubject('');
      setFile(null);
      fetchNotes();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await API.delete(`/notes/${noteId}`);
      fetchNotes();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete note');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-10">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Upload a Note</h2>
        {error && (
          <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>
        )}
        {localStorage.getItem('token') ? (
          <form onSubmit={handleUpload} className="space-y-3">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              required
              className="w-full text-sm text-gray-600"
            />
            <button
              type="submit"
              disabled={uploading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium px-5 py-2.5 rounded-md transition"
            >
              {uploading ? 'Uploading...' : 'Upload Note'}
            </button>
          </form>
        ) : (
          <p className="text-gray-600">
            Please <a href="/login" className="text-blue-500 hover:underline">login</a> to upload a note.
          </p>
        )}
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-4">All Notes</h2>
      {notes.length === 0 ? (
        <p className="text-gray-500">No notes uploaded yet.</p>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <div
              key={note._id}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{note.title}</h3>
                  <span className="inline-block bg-blue-50 text-blue-600 px-2 py-1 rounded-full text-xs font-medium mb-3">
                    {note.subject}
                  </span>
                </div>
                {currentUser && (currentUser.id === note.uploadedBy?._id || currentUser.role === 'admin') && (
                  <button
                    onClick={() => handleDelete(note._id)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Delete
                  </button>
                )}
              </div>
              <div>
                <a
                  href={note.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline text-sm font-medium"
                >
                  View File
                </a>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Uploaded by {note.uploadedBy?.name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notes;