import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import { PageHeader } from '../components/ui';
import { LostFoundArt } from '../components/LostFoundArt';
import LocationMap from '../components/LocationMap';

const CATEGORIES = [
  'Electronics',
  'Books & Notes',
  'Stationery',
  'Clothing & Bags',
  'ID & Cards',
  'Keys',
  'Bottle & Lunchbox',
  'Other',
];

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

const TYPES = {
  lost: {
    title: 'I lost something',
    text: 'Tell everyone what you lost so someone can contact you.',
    tips: [
      'Describe the item clearly: colour, brand, any marks or stickers.',
      'Say where you last had it and roughly when.',
      'Add a photo if you have one, even an old picture helps.',
      'Give a way to reach you, like a phone number or a spot where you sit.',
    ],
  },
  found: {
    title: 'I found something',
    text: 'Help the owner get it back. A photo is required.',
    tips: [
      'Take a clear photo of the item in good light.',
      'Tap "Use my current location" while you are standing where you found it.',
      'Keep one detail secret (a scratch, sticker or what is inside). Ask the owner to describe it before you hand it over.',
      'If it is valuable (ID, wallet, phone), consider handing it to the security office and say so here.',
    ],
  },
};

const GEO_ERRORS = {
  1: 'Location permission was denied. Allow location for this site in your browser settings (the lock icon next to the address), then try again.',
  2: 'Your device could not find its location. Move near a window or outdoors and try again.',
  3: 'Finding your location took too long. Please try again.',
};

function Field({ id, label, optional, hint, counter, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label} {optional && <span className="text-slate-400 font-normal">(optional)</span>}
        </label>
        {counter && <span className="text-xs text-slate-400">{counter}</span>}
      </div>
      {children}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function PostLostFound() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') === 'found' ? 'found' : 'lost';

  const [form, setForm] = useState({
    title: '',
    category: 'Other',
    location: '',
    eventDate: today(),
    description: '',
    contactInfo: '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [fileKey, setFileKey] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [geo, setGeo] = useState(null); // { lat, lng, accuracy }
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');

  // Photo preview (memory is released when the page closes)
  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const pickFile = (picked) => {
    if (!picked) return;
    if (!ALLOWED.includes(picked.type)) {
      setError('Please choose a JPG, PNG or WebP image.');
      return;
    }
    if (picked.size > MAX_SIZE) {
      setError('The image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setFile(picked);
  };

  const removeFile = () => {
    setFile(null);
    setFileKey((k) => k + 1);
  };

  // Reads the device GPS when the user taps the button
  const captureLocation = () => {
    setGeoError('');

    if (!('geolocation' in navigator)) {
      setGeoError('This browser does not support location.');
      return;
    }
    if (!window.isSecureContext) {
      setGeoError('Location only works on a secure (https) page.');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
        setGeoLoading(false);
      },
      (err) => {
        setGeoError(GEO_ERRORS[err.code] || 'Could not get your location. Please try again.');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (type === 'found' && !file) {
      setError('Please add a photo of the item you found.');
      return;
    }

    const data = new FormData();
    data.append('type', type);
    data.append('title', form.title.trim());
    data.append('category', form.category);
    data.append('location', form.location.trim());
    data.append('eventDate', form.eventDate);
    data.append('description', form.description.trim());
    data.append('contactInfo', form.contactInfo.trim());
    if (file) data.append('image', file);
    if (geo) {
      data.append('latitude', String(geo.lat));
      data.append('longitude', String(geo.lng));
      if (Number.isFinite(geo.accuracy)) data.append('accuracy', String(geo.accuracy));
    }

    setSubmitting(true);
    try {
      await API.post('/lostfound', data);
      navigate('/lost-found');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!localStorage.getItem('token')) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600">
          Please{' '}
          <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
            login
          </Link>{' '}
          to post an item.
        </p>
      </div>
    );
  }

  const copy = TYPES[type];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-indigo-50/70 via-slate-50 to-slate-50">
      <PageHeader
        title="Report an item"
        subtitle="Post what you lost or found. The right person may be one scroll away."
        Art={LostFoundArt}
      />

      <div className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {/* Choose the type */}
          <div role="radiogroup" aria-label="Type of post" className="grid sm:grid-cols-2 gap-3">
            {Object.entries(TYPES).map(([key, t]) => {
              const active = type === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setParams({ type: key })}
                  className={`text-left rounded-xl border p-4 transition ${
                    active
                      ? key === 'lost'
                        ? 'border-red-500 bg-red-50 ring-2 ring-red-100'
                        : 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="font-semibold text-slate-900">{t.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{t.text}</p>
                </button>
              );
            })}
          </div>

          {error && (
            <p className="mt-6 bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <Field id="title" label="What is it?" counter={`${form.title.length}/100`}>
              <input
                id="title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                placeholder={type === 'lost' ? 'e.g. Black boAt earbuds case' : 'e.g. Blue water bottle'}
                maxLength={100}
                autoComplete="off"
                required
                className={inputClass}
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-5">
              <Field id="category" label="Category">
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="eventDate" label={type === 'lost' ? 'When did you lose it?' : 'When did you find it?'}>
                <input
                  id="eventDate"
                  name="eventDate"
                  type="date"
                  value={form.eventDate}
                  max={today()}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </Field>
            </div>

            <Field
              id="location"
              label={type === 'lost' ? 'Where did you lose it?' : 'Where did you find it?'}
              hint="Be specific, like 'Library, 2nd floor' or 'Room 204, CSE block'. GPS cannot tell floors or rooms."
            >
              <input
                id="location"
                name="location"
                type="text"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Library, 2nd floor"
                maxLength={120}
                autoComplete="off"
                required
                className={inputClass}
              />
            </Field>

            {/* Live location */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {type === 'found' ? 'Found at: location on map' : 'Last seen: location on map'}{' '}
                    <span className="font-normal text-slate-400">(optional)</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {type === 'found'
                      ? 'Tap the button while you are standing where you found it. People will see this spot on a map.'
                      : 'If you are at the place where you last had it, tap the button to show it on a map.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={captureLocation}
                  disabled={geoLoading}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {geoLoading ? 'Finding you...' : geo ? 'Update location' : 'Use my current location'}
                </button>
              </div>

              {geoError && (
                <p className="mt-3 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">{geoError}</p>
              )}

              {geo && (
                <div className="mt-4">
                  <LocationMap lat={geo.lat} lng={geo.lng} accuracy={geo.accuracy} height="h-48" />
                  <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                    Is this the place? If you are not at the spot right now, remove it. Never share your home location.
                  </p>
                  <button
                    type="button"
                    onClick={() => setGeo(null)}
                    className="mt-3 text-sm font-semibold text-red-600 hover:underline"
                  >
                    Remove location
                  </button>
                </div>
              )}
            </div>

            {/* Photo */}
            <div>
              <span className="block text-sm font-medium text-slate-700 mb-1.5">
                Photo{' '}
                {type === 'found' ? (
                  <span className="text-red-600 font-normal">(required)</span>
                ) : (
                  <span className="text-slate-400 font-normal">(optional)</span>
                )}
              </span>

              {preview ? (
                <div className="relative overflow-hidden rounded-xl border border-slate-200">
                  <img src={preview} alt="Selected item" className="h-56 w-full object-cover" />
                  <button
                    type="button"
                    onClick={removeFile}
                    className="absolute right-3 top-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-red-600 shadow hover:bg-white transition"
                  >
                    Remove photo
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="item-photo"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center justify-center text-center rounded-xl border-2 border-dashed px-4 py-8 cursor-pointer transition ${
                    dragging
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50'
                  }`}
                >
                  <svg className="h-9 w-9 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="mt-2 text-sm font-medium text-slate-700">Click to add a photo, or drag it here</span>
                  <span className="text-xs text-slate-500">JPG, PNG or WebP, up to 5 MB</span>
                </label>
              )}
              <input
                key={fileKey}
                id="item-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
            </div>

            <Field
              id="description"
              label="Description"
              optional
              counter={`${form.description.length}/1000`}
              hint={
                type === 'found'
                  ? 'Do not write every detail. Keep one detail secret to verify the real owner.'
                  : 'Colour, brand, size, marks, stickers, or what was inside.'
              }
            >
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={1000}
                placeholder="Add anything that helps identify the item."
                className={`${inputClass} min-h-[120px] resize-y`}
              />
            </Field>

            <Field
              id="contactInfo"
              label="How can people reach you?"
              hint="Only logged-in students on Campus Connect can see this."
            >
              <input
                id="contactInfo"
                name="contactInfo"
                type="text"
                value={form.contactInfo}
                onChange={handleChange}
                placeholder="e.g. WhatsApp 98xxxxxx12, or CSE block, 3rd year"
                maxLength={120}
                autoComplete="off"
                required
                className={inputClass}
              />
            </Field>

            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-2 border-t border-slate-100">
              <Link
                to="/lost-found"
                className="px-6 py-3 mt-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold text-center hover:bg-slate-100 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 mt-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition"
              >
                {submitting ? 'Posting...' : type === 'lost' ? 'Post lost item' : 'Post found item'}
              </button>
            </div>
          </form>
        </div>

        {/* Tips */}
        <aside className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:sticky lg:top-24">
          <h3 className="text-base font-semibold text-slate-900">
            {type === 'lost' ? 'Tips for finding it faster' : 'Tips for returning it safely'}
          </h3>
          <ul className="mt-4 space-y-3">
            {copy.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-sm text-slate-600">
                <svg className="h-5 w-5 text-indigo-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {tip}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default PostLostFound;