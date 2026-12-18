// Copies the face-api model files from node_modules into public/models so
// Vite serves them with the app. Runs automatically before `npm run dev`
// and `npm run build`, so the large model files never need to be committed.
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'node_modules', '@vladmandic', 'face-api', 'model');
const target = join(root, 'public', 'models');
const NEEDED = ['ssd_mobilenetv1_model', 'tiny_face_detector_model', 'face_landmark_68_model', 'face_recognition_model'];

if (!existsSync(source)) {
  console.warn('[face-models] @vladmandic/face-api is not installed; run npm install first.');
  process.exit(0);
}

mkdirSync(target, { recursive: true });
let copied = 0;
for (const file of readdirSync(source)) {
  if (NEEDED.some((name) => file.startsWith(`${name}.`) || file.startsWith(`${name}-`))) {
    cpSync(join(source, file), join(target, file));
    copied++;
  }
}
console.log(`[face-models] copied ${copied} model files to public/models`);
