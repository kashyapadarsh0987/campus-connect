import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

function Placements() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  const fetchStories = async () => {
    try {
      const res = await API.get('/placements');
      setStories(res.data);
    } catch (err) {
      console.error('Error fetching placement stories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  const handleDelete = async (storyId) => {
    if (!window.confirm('Are you sure you want to delete this placement story?')) return;
    try {
      await API.delete(`/placements/${storyId}`);
      fetchStories();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete story');
    }
  };

  if (loading) {
    return <p className="text-center text-gray-500 mt-16">Loading placement stories...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Placement Stories</h2>
        <Link
          to="/post-placement"
          className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-md text-sm transition"
        >
          Share Your Story
        </Link>
      </div>

      {stories.length === 0 ? (
        <p className="text-gray-500">No placement stories shared yet.</p>
      ) : (
        <div className="space-y-4">
          {stories.map((story) => (
            <div
              key={story._id}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-800">{story.companyName}</h3>
                <div className="flex items-center gap-3">
                  <span className="bg-green-50 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                    Batch {story.batchYear}
                  </span>
                  {currentUser && (currentUser.id === story.postedBy?._id || currentUser.role === 'admin') && (
                    <button
                      onClick={() => handleDelete(story._id)}
                      className="text-red-500 hover:text-red-700 text-xs font-medium"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              {story.role && (
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Role:</span> {story.role}
                </p>
              )}
              {story.package && (
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">Package:</span> {story.package}
                </p>
              )}
              <p className="text-gray-700 mb-3">{story.strategy}</p>

              {story.showContact && (story.contactEmail || story.linkedinUrl) && (
                <div className="bg-blue-50 rounded-md p-3 text-sm">
                  <p className="font-medium text-blue-700 mb-1">Contact for guidance:</p>
                  {story.contactEmail && <p className="text-blue-600">Email: {story.contactEmail}</p>}
                  {story.linkedinUrl && (
                    <a
                      href={story.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      LinkedIn Profile
                    </a>
                  )}
                </div>
              )}

              <div className="text-xs text-gray-500 mt-3">
                Shared by {story.postedBy?.name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Placements;