import * as faceapi from '@vladmandic/face-api';

// Model files are copied to public/models at build time (see
// scripts/copy-face-models.mjs). Set VITE_FACE_MODEL_URL to load them from
// somewhere else instead.
const MODEL_URL = import.meta.env.VITE_FACE_MODEL_URL || '/models';

let loadingPromise = null;

export function loadFaceModels() {
  if (!loadingPromise) {
    loadingPromise = (async () => {
      await faceapi.tf.ready();
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);
    })().catch((err) => {
      loadingPromise = null; // allow a retry
      throw err;
    });
  }
  return loadingPromise;
}

export function detectorOptions(minConfidence = 0.5) {
  return new faceapi.SsdMobilenetv1Options({ minConfidence, maxResults: 100 });
}

// All faces in a video frame, each with landmarks and a 128-number descriptor.
export function detectAllWithDescriptors(input, minConfidence) {
  return faceapi
    .detectAllFaces(input, detectorOptions(minConfidence))
    .withFaceLandmarks()
    .withFaceDescriptors();
}

// Fast detection for the live attendance camera: faces and landmarks only,
// no descriptors. Fast enough (several frames a second) to catch a blink.
export function detectAllFast(input) {
  return faceapi
    .detectAllFaces(input, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.4 }))
    .withFaceLandmarks();
}

// Descriptor for one face already found by detectAllFast, aligned the same
// way face-api does it for enrollment.
export async function computeDescriptor(input, landmarks) {
  const [faceCanvas] = await faceapi.extractFaces(input, [landmarks.align(null, { useDlibAlignment: true })]);
  if (!faceCanvas) return null;
  return faceapi.nets.faceRecognitionNet.computeFaceDescriptor(faceCanvas);
}

// Round to keep request bodies small; 6 decimals keeps matching accuracy.
export function descriptorToArray(descriptor) {
  return Array.from(descriptor, (n) => Number(n.toFixed(6)));
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Eye aspect ratio: drops sharply when the eye closes. Used to see a blink.
function eyeAspectRatio(eye) {
  const [p1, p2, p3, p4, p5, p6] = eye;
  return (dist(p2, p6) + dist(p3, p5)) / (2 * dist(p1, p4));
}

export function averageEyeAspectRatio(landmarks) {
  return (eyeAspectRatio(landmarks.getLeftEye()) + eyeAspectRatio(landmarks.getRightEye())) / 2;
}

export async function startCamera(videoEl, { deviceId, facingMode = 'user', width = 1280, height = 720 } = {}) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('This browser cannot use the camera. Use a recent Chrome, Edge, Firefox or Safari over HTTPS.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode }),
      width: { ideal: width },
      height: { ideal: height }
    },
    audio: false
  });
  videoEl.srcObject = stream;
  await videoEl.play();
  return stream;
}

export async function listCameras() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter((d) => d.kind === 'videoinput');
}

export function stopCamera(stream) {
  stream?.getTracks().forEach((t) => t.stop());
}

export { faceapi };
