import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import { getUser, homeFor } from '../lib/auth';
import {
  loadFaceModels,
  detectAllFast,
  computeDescriptor,
  descriptorToArray,
  averageEyeAspectRatio,
  startCamera,
  stopCamera,
  listCameras
} from '../lib/faceApi';
import { createBlinkState, updateBlink, resetBlink } from '../lib/liveness';

// How long a face may vanish before we forget it
const TRACK_TIMEOUT_MS = 2000;
// How often an unrecognised face is checked again
const RETRY_IDENTIFY_MS = 2000;
// Recognised faces are checked again in case two people crossed paths
const REVERIFY_MS = 5000;
let nextTrackId = 1;

// Match this frame's faces to the faces we were already following.
function updateTracks(tracks, faces, now) {
  const unclaimed = new Set(tracks.keys());
  for (const face of faces) {
    const box = face.detection.box;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    let best = null;
    let bestDist = Infinity;
    for (const id of unclaimed) {
      const t = tracks.get(id);
      const d = Math.hypot(t.cx - cx, t.cy - cy);
      if (d < bestDist && d < box.width) {
        best = t;
        bestDist = d;
      }
    }
    if (!best) {
      best = {
        id: nextTrackId++,
        blink: createBlinkState(),
        blinked: false,
        studentId: null,
        lastStudentId: null,
        name: null,
        distance: null,
        lastIdentifiedAt: 0,
        unknown: false
      };
      tracks.set(best.id, best);
    } else {
      unclaimed.delete(best.id);
    }
    best.cx = cx;
    best.cy = cy;
    best.box = box;
    best.lastSeen = now;
    best.landmarks = face.landmarks;
    best.blinked = updateBlink(best.blink, averageEyeAspectRatio(face.landmarks), now);
  }
  for (const [id, t] of tracks) {
    if (now - t.lastSeen > TRACK_TIMEOUT_MS) tracks.delete(id);
  }
}

function drawOverlay(canvas, video, tracks, marked, requireBlink) {
  if (!canvas || !video.videoWidth) return;
  if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
  if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const fontSize = Math.max(14, Math.round(canvas.width / 60));
  ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
  ctx.lineWidth = Math.max(2, canvas.width / 400);

  for (const t of tracks.values()) {
    let color = '#3b82f6';
    let label = 'Checking...';
    if (t.studentId && marked.has(t.studentId)) {
      color = '#16a34a';
      label = `${t.name} ✓`;
    } else if (t.studentId) {
      color = '#f59e0b';
      label = requireBlink && !t.blinked ? `${t.name}: please blink` : t.name;
    } else if (t.unknown) {
      color = '#9ca3af';
      label = 'Not recognised';
    }
    const { x, y, width, height } = t.box;
    ctx.strokeStyle = color;
    ctx.strokeRect(x, y, width, height);
    const textWidth = ctx.measureText(label).width + 10;
    ctx.fillStyle = color;
    ctx.fillRect(x, y - fontSize - 8, textWidth, fontSize + 8);
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x + 5, y - 6);
  }
}

function TakeAttendance() {
  const { id: classId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [requireBlink, setRequireBlink] = useState(true);
  const [cameras, setCameras] = useState([]);
  const [cameraId, setCameraId] = useState('');
  const [facesInView, setFacesInView] = useState(0);
  const [noSession, setNoSession] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const runningRef = useRef(false);
  const tracksRef = useRef(new Map());
  const markedRef = useRef(new Set());
  const identifyingRef = useRef(false);
  const requireBlinkRef = useRef(true);
  const sessionIdRef = useRef(null);

  useEffect(() => {
    requireBlinkRef.current = requireBlink;
  }, [requireBlink]);

  const loadSession = useCallback(async (sessionId) => {
    const res = await API.get(`/attendance/sessions/${sessionId}`);
    setSession(res.data);
    setStudents(res.data.students);
    markedRef.current = new Set(res.data.students.filter((s) => s.present).map((s) => s.id));
  }, []);

  // Pick up a session that is already open for this class, if any.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await API.get(`/classes/${classId}/sessions`);
        const open = res.data.find((s) => s.status === 'open');
        if (cancelled) return;
        if (open) {
          sessionIdRef.current = open.id;
          await loadSession(open.id);
        } else {
          setNoSession(true);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Could not load this class');
      }
    })();
    return () => {
      cancelled = true;
      runningRef.current = false;
      stopCamera(streamRef.current);
    };
  }, [classId, loadSession]);

  const startSession = async () => {
    setError('');
    try {
      const res = await API.post(`/classes/${classId}/sessions`);
      sessionIdRef.current = res.data.id;
      await loadSession(res.data.id);
      setNoSession(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not start the attendance session');
    }
  };

  const discardSession = async () => {
    if (!window.confirm('Discard this session? Attendance marked in it will be deleted and it will not count in reports.')) return;
    try {
      pauseCamera();
      await API.delete(`/attendance/sessions/${sessionIdRef.current}`);
      navigate(homeFor(getUser()?.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not discard the session');
    }
  };

  const setPresent = (studentId, present, method) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, present, method: present ? method : undefined } : s))
    );
  };

  const markByFace = async (track) => {
    const studentId = track.studentId;
    markedRef.current.add(studentId);
    setPresent(studentId, true, 'face');
    try {
      await API.post(`/attendance/sessions/${sessionIdRef.current}/mark`, {
        studentId,
        method: 'face',
        distance: track.distance,
        livenessPassed: track.blinked
      });
    } catch (err) {
      markedRef.current.delete(studentId);
      setPresent(studentId, false);
      setError(err.response?.data?.message || `Could not mark ${track.name} present`);
    }
  };

  // Faces seen in this frame that need checking (only those, so the face crop
  // matches the landmarks)
  const dueForIdentify = (now) =>
    [...tracksRef.current.values()].filter((t) => {
      if (t.lastSeen !== now) return false;
      if (t.studentId) return now - t.lastIdentifiedAt > REVERIFY_MS;
      return now - t.lastIdentifiedAt > (t.unknown ? RETRY_IDENTIFY_MS : 0);
    });

  // Sends face descriptors to the server; runs alongside the camera loop.
  const identifyTracks = async (due) => {
    identifyingRef.current = true;
    try {
      const res = await API.post(`/attendance/sessions/${sessionIdRef.current}/identify`, {
        descriptors: due.map(({ descriptor }) => descriptor)
      });
      const stamp = Date.now();
      res.data.matches.forEach((match, i) => {
        const t = due[i].track;
        t.lastIdentifiedAt = stamp;
        if (match) {
          if (t.lastStudentId && t.lastStudentId !== match.studentId) {
            // A different person is now in this box; start the blink check again
            resetBlink(t.blink);
            t.blinked = false;
          }
          t.studentId = match.studentId;
          t.lastStudentId = match.studentId;
          t.name = match.name;
          t.distance = match.distance;
          t.unknown = false;
        } else {
          // Keep any blink already seen: one unclear frame is not a new person
          t.studentId = null;
          t.name = null;
          t.unknown = true;
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Face check failed; retrying');
    } finally {
      identifyingRef.current = false;
    }
  };

  const loop = async () => {
    const video = videoRef.current;
    while (runningRef.current) {
      try {
        if (video.readyState >= 2) {
          // Faces and eye landmarks only, every frame, so blinks are not missed
          const faces = await detectAllFast(video);
          const now = Date.now();
          updateTracks(tracksRef.current, faces, now);
          setFacesInView(faces.length);

          // The slower face-recognition step runs only for faces that need it
          if (!identifyingRef.current) {
            const due = [];
            for (const track of dueForIdentify(now)) {
              const descriptor = await computeDescriptor(video, track.landmarks);
              if (descriptor) due.push({ track, descriptor: descriptorToArray(descriptor) });
            }
            if (due.length > 0) identifyTracks(due); // not awaited, so the video keeps tracking
          }

          for (const t of tracksRef.current.values()) {
            const ready = t.studentId && (t.blinked || !requireBlinkRef.current);
            if (ready && !markedRef.current.has(t.studentId)) markByFace(t);
          }
          drawOverlay(canvasRef.current, video, tracksRef.current, markedRef.current, requireBlinkRef.current);
        }
      } catch (err) {
        console.error('Face detection error', err);
      }
      // Yield to the browser briefly; detection itself sets the pace
      await new Promise((r) => setTimeout(r, 15));
    }
  };

  const openCamera = async (deviceId = cameraId) => {
    setError('');
    setStarting(true);
    setMessage('Loading face recognition models...');
    try {
      await loadFaceModels();
      stopCamera(streamRef.current);
      streamRef.current = await startCamera(videoRef.current, { deviceId: deviceId || undefined });
      setCameras(await listCameras());
      setCameraOn(true);
      setMessage('');
      tracksRef.current = new Map();
      if (!runningRef.current) {
        runningRef.current = true;
        loop();
      }
    } catch (err) {
      setError(err.message || 'Could not start the camera');
      setMessage('');
    } finally {
      setStarting(false);
    }
  };

  const pauseCamera = () => {
    runningRef.current = false;
    stopCamera(streamRef.current);
    streamRef.current = null;
    setCameraOn(false);
    setFacesInView(0);
    const canvas = canvasRef.current;
    canvas?.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  };

  const toggleManual = async (student) => {
    setError('');
    const sessionId = sessionIdRef.current;
    try {
      if (student.present) {
        await API.delete(`/attendance/sessions/${sessionId}/mark/${student.id}`);
        markedRef.current.delete(student.id);
        // Forget this student on screen so the camera can mark them again if they are really here
        for (const t of tracksRef.current.values()) {
          if (t.studentId === student.id) {
            resetBlink(t.blink);
            t.blinked = false;
          }
        }
        setPresent(student.id, false);
      } else {
        await API.post(`/attendance/sessions/${sessionId}/mark`, { studentId: student.id, method: 'manual' });
        markedRef.current.add(student.id);
        setPresent(student.id, true, 'manual');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update attendance');
    }
  };

  const finish = async () => {
    if (!window.confirm('Finish this session? You will not be able to change it afterwards.')) return;
    try {
      pauseCamera();
      await API.post(`/attendance/sessions/${sessionIdRef.current}/close`);
      navigate(`/classes/${classId}/report`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not close the session');
    }
  };

  const presentCount = students.filter((s) => s.present).length;
  const notEnrolled = students.filter((s) => !s.faceEnrolled).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
        <div>
          <Link to={homeFor(getUser()?.role)} className="text-sm text-blue-500 hover:underline">← Dashboard</Link>
          <h1 className="text-2xl font-bold text-gray-800">{session?.class.name || 'Attendance'}</h1>
          {session && (
            <p className="text-sm text-gray-600">Started {new Date(session.startedAt).toLocaleString()}</p>
          )}
        </div>
        {session && (
          <div className="flex gap-2">
            <button
              onClick={discardSession}
              className="border border-gray-300 hover:border-red-500 hover:text-red-600 text-gray-700 px-4 py-2.5 rounded-md text-sm font-medium transition"
            >
              Discard
            </button>
            <button
              onClick={finish}
              className="bg-gray-900 hover:bg-gray-700 text-white px-5 py-2.5 rounded-md text-sm font-medium transition"
            >
              Finish session
            </button>
          </div>
        )}
      </div>

      {error && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</p>}
      {message && <p className="bg-blue-50 text-blue-700 text-sm p-3 rounded-md mb-4">{message}</p>}

      {noSession && !session && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm text-center">
          <p className="text-gray-700 mb-4">Start a session for this lecture, then turn on the camera.</p>
          <button
            onClick={startSession}
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2.5 rounded-md transition"
          >
            Start session
          </button>
        </div>
      )}

      <div className={session ? 'grid gap-6 lg:grid-cols-[2fr_1fr]' : 'hidden'}>
        <div>
          <div className="relative bg-black rounded-xl overflow-hidden min-h-[240px]">
            <video ref={videoRef} muted playsInline className="w-full block" />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
            {!cameraOn && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => openCamera()}
                  disabled={!session || starting}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium px-5 py-2.5 rounded-md transition"
                >
                  {starting ? 'Starting...' : 'Start camera'}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
            {cameraOn && (
              <button onClick={pauseCamera} className="border border-gray-300 hover:border-gray-500 px-4 py-2 rounded-md font-medium">
                Stop camera
              </button>
            )}
            {cameras.length > 1 && (
              <select
                value={cameraId}
                onChange={(e) => { setCameraId(e.target.value); openCamera(e.target.value); }}
                className="border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="">Default camera</option>
                {cameras.map((c, i) => (
                  <option key={c.deviceId} value={c.deviceId}>{c.label || `Camera ${i + 1}`}</option>
                ))}
              </select>
            )}
            <label className="flex items-center gap-2 text-gray-700">
              <input type="checkbox" checked={requireBlink} onChange={(e) => setRequireBlink(e.target.checked)} />
              Require a blink before marking (blocks printed photos)
            </label>
            {requireBlink && cameraOn && (
              <p className="w-full text-xs text-gray-600">
                Ask each student to look at the camera and blink slowly, closing their eyes for about half a second.
                A name in orange means they were recognised and the camera is waiting for that blink.
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-gray-800">{facesInView}</p>
              <p className="text-xs text-gray-500">Faces in view</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-700">{presentCount}</p>
              <p className="text-xs text-gray-500">Marked present</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-gray-800">{students.length}</p>
              <p className="text-xs text-gray-500">In class</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Compare "Marked present" with a quick headcount of the room. If it is higher, someone may be marked who is not here.
            Works best when students come close to the camera a few at a time, in good light.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-1">Students</h2>
          {notEnrolled > 0 && (
            <p className="text-xs text-amber-700 mb-3">
              {notEnrolled} student{notEnrolled === 1 ? ' has' : 's have'} not enrolled a face. Tick them by hand.
            </p>
          )}
          {students.length === 0 && (
            <p className="text-sm text-gray-500">No students have joined this class yet.</p>
          )}
          <ul className="divide-y divide-gray-100 max-h-[60vh] overflow-y-auto">
            {students.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2 gap-2">
                <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                  <input type="checkbox" checked={s.present} onChange={() => toggleManual(s)} />
                  <span className="truncate text-sm text-gray-800">{s.name}</span>
                </label>
                <span className="text-xs text-gray-500 shrink-0">
                  {s.present ? (s.method === 'face' ? 'Face' : 'By hand') : s.faceEnrolled ? '' : 'No face'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default TakeAttendance;
