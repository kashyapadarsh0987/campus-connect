import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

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
      const res = await API.post('/doubts', formData);
      navigate(`/doubts/${res.data.doubt._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post doubt');
    } finally {
      setSubmitting(false);
    }
  };

  if (!localStorage.getItem('token')) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600">
          Please <a href="/login" className="text-blue-500 hover:underline">login</a> to post a doubt.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Post a New Doubt</h2>
        {error && (
          <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            name="title"
            placeholder="Doubt Title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div>
            <input
              type="text"
              name="subject"
              placeholder="Subject (optional — leave blank for AI to suggest)"
              value={formData.subject}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1">
              ✨ Leave blank and our AI will auto-suggest a subject based on your doubt
            </p>
          </div>
          <textarea
            name="description"
            placeholder="Describe your doubt in detail..."
            value={formData.description}
            onChange={handleChange}
            required
            className="w-full min-h-[120px] px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium py-2.5 rounded-md transition"
          >
            {submitting ? 'Posting...' : 'Post Doubt'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PostDoubt;