import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

function Doubts() {
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoubts = async () => {
      try {
        const res = await API.get('/doubts');
        setDoubts(res.data);
      } catch (err) {
        console.error('Error fetching doubts:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoubts();
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500 mt-16">Loading doubts...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">All Doubts</h2>
      {doubts.length === 0 ? (
        <p className="text-gray-500">No doubts posted yet.</p>
      ) : (
        <div className="space-y-4">
          {doubts.map((doubt) => (
            <Link
              key={doubt._id}
              to={`/doubts/${doubt._id}`}
              className="block bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-1">{doubt.title}</h3>
              <p className="text-gray-600 text-sm mb-3">
                {doubt.description.slice(0, 100)}...
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
                  {doubt.subject}
                </span>
                <span>Posted by {doubt.postedBy?.name}</span>
                <span>•</span>
                <span>{doubt.answersCount} answers</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Doubts;