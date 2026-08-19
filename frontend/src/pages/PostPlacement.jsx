import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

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
    setSubmitting(true);
    try {
      await API.post('/placements', formData);
      navigate('/placements');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post placement story');
    } finally {
      setSubmitting(false);
    }
  };

  if (!localStorage.getItem('token')) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600">
          Please <a href="/login" className="text-blue-500 hover:underline">login</a> to share your placement story.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Share Your Placement Story</h2>
        {error && (
          <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            name="companyName"
            placeholder="Company Name"
            value={formData.companyName}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            name="role"
            placeholder="Role (e.g., SDE Intern)"
            value={formData.role}
            onChange={handleChange}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            name="package"
            placeholder="Package (e.g., 12 LPA)"
            value={formData.package}
            onChange={handleChange}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            name="batchYear"
            placeholder="Batch Year (e.g., 2025)"
            value={formData.batchYear}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            name="strategy"
            placeholder="Share your preparation strategy..."
            value={formData.strategy}
            onChange={handleChange}
            required
            className="w-full min-h-[120px] px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="border-t border-gray-200 pt-3">
            <label className="flex items-center gap-2 text-sm text-gray-700 mb-3">
              <input
                type="checkbox"
                name="showContact"
                checked={formData.showContact}
                onChange={handleChange}
              />
              Allow juniors to see my contact info below
            </label>
            <input
              type="email"
              name="contactEmail"
              placeholder="Contact Email (optional)"
              value={formData.contactEmail}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
            />
            <input
              type="text"
              name="linkedinUrl"
              placeholder="LinkedIn URL (optional)"
              value={formData.linkedinUrl}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium py-2.5 rounded-md transition"
          >
            {submitting ? 'Posting...' : 'Share Story'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PostPlacement;