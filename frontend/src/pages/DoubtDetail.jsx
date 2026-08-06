import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';

function DoubtDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doubt, setDoubt] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [error, setError] = useState('');

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  const fetchData = async () => {
    try {
      const doubtRes = await API.get(`/doubts/${id}`);
      setDoubt(doubtRes.data);

      const answersRes = await API.get(`/answers/${id}`);
      setAnswers(answersRes.data);
    } catch (err) {
      console.error('Error fetching doubt details:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post(`/answers/${id}`, { content: newAnswer });
      setNewAnswer('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post answer');
    }
  };

  const handleDeleteDoubt = async () => {
    if (!window.confirm('Are you sure you want to delete this doubt?')) return;
    try {
      await API.delete(`/doubts/${id}`);
      navigate('/doubts');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete doubt');
    }
  };

  const handleDeleteAnswer = async (answerId) => {
    if (!window.confirm('Are you sure you want to delete this answer?')) return;
    try {
      await API.delete(`/answers/${answerId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete answer');
    }
  };

  if (!doubt) {
    return <p className="text-center text-gray-500 mt-16">Loading...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
        <div className="flex justify-between items-start mb-3">
          <h2 className="text-2xl font-bold text-gray-800">{doubt.title}</h2>
          {currentUser && (currentUser.id === doubt.postedBy?._id || currentUser.role === 'admin') && (
            <button
              onClick={handleDeleteDoubt}
              className="text-red-500 hover:text-red-700 text-sm font-medium"
            >
              Delete
            </button>
          )}
        </div>
        <p className="text-gray-700 mb-4">{doubt.description}</p>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
            {doubt.subject}
          </span>
          <span>Posted by {doubt.postedBy?.name}</span>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Answers ({answers.length})
      </h3>

      {answers.length === 0 ? (
        <p className="text-gray-500 mb-8">No answers yet. Be the first to help!</p>
      ) : (
        <div className="space-y-3 mb-8">
          {answers.map((ans) => (
            <div
              key={ans._id}
              className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
            >
              <div className="flex justify-between items-start">
                <p className="text-gray-700 mb-2">{ans.content}</p>
                {currentUser && (currentUser.id === ans.answeredBy?._id || currentUser.role === 'admin') && (
                  <button
                    onClick={() => handleDeleteAnswer(ans._id)}
                    className="text-red-500 hover:text-red-700 text-xs font-medium ml-3 whitespace-nowrap"
                  >
                    Delete
                  </button>
                )}
              </div>
              <div className="text-xs text-gray-500">— {ans.answeredBy?.name}</div>
            </div>
          ))}
        </div>
      )}

      <h3 className="text-lg font-semibold text-gray-800 mb-3">Post an Answer</h3>
      {error && (
        <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-3">{error}</p>
      )}
      {localStorage.getItem('token') ? (
        <form onSubmit={handleAnswerSubmit}>
          <textarea
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            placeholder="Write your answer..."
            required
            className="w-full min-h-[100px] px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
          />
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-md transition"
          >
            Submit Answer
          </button>
        </form>
      ) : (
        <p className="text-gray-600">
          Please <a href="/login" className="text-blue-500 hover:underline">login</a> to post an answer.
        </p>
      )}
    </div>
  );
}

export default DoubtDetail;