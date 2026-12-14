import { useEffect, useRef, useState } from 'react';
import API from '../api/axios';
import {
  loadFaceModels,
  detectAllWithDescriptors,
  descriptorToArray,
  startCamera,
  stopCamera
} from '../lib/faceApi';

const SAMPLES_NEEDED = 3;

function FaceEnroll() {
  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
  const [status, setStatus] = useState(null);
  const [consent, setConsent] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [samples, setSamples] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const fetchStatus = async () => {
    try {
      const res = await API.get('/face/me');
      setStatus(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your face enrollment status');
    }
  };

  useEffect(() => {
    fetchStatus();
    return () => stopCamera(streamRef.current);
  }, []);

  const openCamera = async () => {
    setError('');
    setMessage('Loading face recognition models...');
    setBusy(true);
    try {
      await loadFaceModels();
      streamRef.current = await startCamera(videoRef.current);
      setCameraOn(true);
      setSamples([]);
      setMessage('Look straight at the camera, then press Capture. Turn your head slightly between captures.');
    } catch (err) {
      setError(err.message || 'Could not start the camera');
      setMessage('');
    } finally {
      setBusy(false);
    }
  };

  const closeCamera = () => {
    stopCamera(streamRef.current);
    streamRef.current = null;
    setCameraOn(false);
  };

  const capture = async () => {
    setError('');
    setBusy(true);
    try {
      const faces = await detectAllWithDescriptors(videoRef.current, 0.6);
      if (faces.length === 0) {
        setError('No face found. Move closer and make sure your face is well lit.');
        return;
      }
      if (faces.length > 1) {
        setError('More than one face is in view. Only you should be in front of the camera.');
        return;
      }
      const face = faces[0];
      if (face.detection.score < 0.8) {
        setError('The picture is not clear enough. Face the camera in good light and try again.');
        return;
      }
      const next = [...samples, descriptorToArray(face.descriptor)];
      setSamples(next);
      setMessage(
        next.length < SAMPLES_NEEDED
          ? `Captured ${next.length} of ${SAMPLES_NEEDED}. Turn your head slightly and capture again.`
          : 'All samples captured. Press Save to finish.'
      );
    } catch (err) {
      setError(err.message || 'Capture failed');
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setError('');
    setBusy(true);
    try {
      await API.post('/face/enroll', { consent: true, descriptors: samples });
      closeCamera();
      setSamples([]);
      setMessage('Your face is enrolled. Your teacher can now take your attendance by camera.');
      fetchStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your face data');
    } finally {
      setBusy(false);
    }
  };

  const deleteFaceData = async () => {
    if (!window.confirm('Delete your face data? Your teacher will need to mark you by hand until you enroll again.')) return;
    setError('');
    try {
      const res = await API.delete('/face/me');
      setMessage(res.data.message);
      setConsent(false);
      fetchStatus();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete your face data');
    }
  };

  if (currentUser && currentUser.role !== 'student') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <p className="text-gray-600">Face enrollment is only for students.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Face attendance</h1>
      <p className="text-gray-600 mb-6">
        Enroll your face so your teacher can mark your attendance with the classroom camera.
      </p>

      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      {message && <p className="bg-blue-50 text-blue-700 text-sm p-3 rounded-md mb-4">{message}</p>}

      {status?.enrolled && !cameraOn && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-6">
          <p className="text-green-700 font-medium mb-1">Your face is enrolled.</p>
          <p className="text-sm text-gray-600 mb-4">
            You gave consent on {new Date(status.consentGivenAt).toLocaleString()}.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => { setConsent(false); setStatus({ ...status, enrolled: false, reenrolling: true }); }}
              className="border border-gray-300 hover:border-blue-500 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Enroll again
            </button>
            <button
              onClick={deleteFaceData}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Delete my face data
            </button>
          </div>
        </div>
      )}

      {status && !status.enrolled && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Your consent</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1 mb-4">
            <li>Your camera is used only while this page is open and you press Capture.</li>
            <li>No photo is uploaded or stored. Your browser turns your face into a set of numbers, and only those numbers are saved.</li>
            <li>They are used only to mark your attendance in classes you have joined, and only your class teachers and admins can run that check.</li>
            <li>You can delete your face data from this page at any time. Your teacher can still mark you by hand.</li>
            <li>Enrolling is your choice. If you do not enroll, your teacher marks your attendance by hand.</li>
          </ul>
          <label className="flex items-start gap-2 text-sm text-gray-800 mb-5">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1"
            />
            <span>I agree to my face data being stored and used for class attendance as described above.</span>
          </label>

          {!cameraOn ? (
            <button
              onClick={openCamera}
              disabled={!consent || busy}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium px-5 py-2.5 rounded-md transition"
            >
              {busy ? 'Starting...' : 'Start camera'}
            </button>
          ) : null}
        </div>
      )}

      <div className={cameraOn ? 'mt-6' : 'hidden'}>
        <video
          ref={videoRef}
          muted
          playsInline
          className="w-full rounded-xl bg-black"
          style={{ transform: 'scaleX(-1)' }}
        />
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <button
            onClick={capture}
            disabled={busy || samples.length >= SAMPLES_NEEDED}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium px-5 py-2.5 rounded-md transition"
          >
            Capture ({samples.length}/{SAMPLES_NEEDED})
          </button>
          <button
            onClick={save}
            disabled={busy || !consent || samples.length < SAMPLES_NEEDED}
            className="bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-medium px-5 py-2.5 rounded-md transition"
          >
            Save
          </button>
          <button
            onClick={() => { closeCamera(); setSamples([]); setMessage(''); }}
            className="text-gray-600 hover:text-gray-800 text-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default FaceEnroll;
