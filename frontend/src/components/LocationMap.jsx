const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

// Shows a pin on a free OpenStreetMap map, plus Google Maps links. No API key needed.
export default function LocationMap({ lat, lng, accuracy, height = 'h-56' }) {
  if (!isNum(lat) || !isNum(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }

  const la = lat.toFixed(6);
  const ln = lng.toFixed(6);
  const bbox = [lng - 0.004, lat - 0.003, lng + 0.004, lat + 0.003].map((n) => n.toFixed(6)).join('%2C');
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${la}%2C${ln}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${la},${ln}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${la},${ln}`;
  const rough = isNum(accuracy) && accuracy > 100;

  return (
    <div>
      <div className={`${height} w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100`}>
        <iframe
          title="Item location map"
          src={src}
          loading="lazy"
          className="h-full w-full"
        />
      </div>

      {isNum(accuracy) && (
        <p className={`mt-2 text-xs ${rough ? 'text-amber-700' : 'text-slate-500'}`}>
          {rough
            ? `Approximate location (accurate to about ${Math.round(accuracy)} m). Please also check the place description.`
            : `Accurate to about ${Math.max(1, Math.round(accuracy))} m`}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
        >
          Open in Google Maps
        </a>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
        >
          Get directions
        </a>
      </div>
    </div>
  );
}