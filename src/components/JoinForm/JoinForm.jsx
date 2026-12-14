import { useEffect, useRef, useState } from "react";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../Reveal/Reveal.jsx";
import "./JoinForm.css";

const initial = { name: "", phone: "", email: "", garageName: "", address: "", latitude: "", longitude: "", spots: "", type: "" };

// Leaflet is loaded on demand so no extra npm package is required.
let leafletPromise;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.querySelector('link[data-leaflet="true"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.dataset.leaflet = "true";
        document.head.appendChild(link);
      }
      const existing = document.querySelector('script[data-leaflet="true"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(window.L), { once: true });
        existing.addEventListener("error", reject, { once: true });
        if (window.L) resolve(window.L);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.dataset.leaflet = "true";
      script.onload = () => resolve(window.L);
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }
  return leafletPromise;
}

function GarageMapPicker({ open, onClose, onSelect, initialPoint, labels }) {
  const mapNode = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [point, setPoint] = useState(initialPoint || [26.5594, 31.6957]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    loadLeaflet().then((L) => {
      if (cancelled || !mapNode.current || mapRef.current) return;
      const start = initialPoint || [26.5594, 31.6957];
      const map = L.map(mapNode.current, { scrollWheelZoom: true }).setView(start, initialPoint ? 16 : 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
      }).addTo(map);
      const marker = L.marker(start, { draggable: true }).addTo(map);
      const update = (latlng) => {
        const coords = [latlng.lat, latlng.lng];
        setPoint(coords);
        marker.setLatLng(coords);
      };
      map.on("click", (event) => update(event.latlng));
      marker.on("dragend", () => update(marker.getLatLng()));
      mapRef.current = map;
      markerRef.current = marker;
      setPoint(start);
      setTimeout(() => map.invalidateSize(), 100);
    }).catch(() => setError(labels.mapError));
    return () => { cancelled = true; };
  }, [open]);

  useEffect(() => {
    if (!open) {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; markerRef.current = null; }
      return;
    }
    const timer = setTimeout(() => mapRef.current?.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [open]);

  const searchPlace = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setBusy(true); setError("");
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
      const response = await fetch(url, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("search");
      const results = await response.json();
      if (!results.length) { setError(labels.notFound); return; }
      const coords = [Number(results[0].lat), Number(results[0].lon)];
      mapRef.current?.setView(coords, 17);
      markerRef.current?.setLatLng(coords);
      setPoint(coords);
    } catch { setError(labels.mapError); }
    finally { setBusy(false); }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) { setError(labels.locationUnavailable); return; }
    setBusy(true); setError("");
    navigator.geolocation.getCurrentPosition((position) => {
      const coords = [position.coords.latitude, position.coords.longitude];
      mapRef.current?.setView(coords, 17);
      markerRef.current?.setLatLng(coords);
      setPoint(coords); setBusy(false);
    }, () => { setError(labels.locationDenied); setBusy(false); }, { enableHighAccuracy: true, timeout: 10000 });
  };

  const confirm = async () => {
    setBusy(true); setError("");
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${point[0]}&lon=${point[1]}`);
      const data = response.ok ? await response.json() : null;
      const address = data?.display_name || `${point[0].toFixed(6)}, ${point[1].toFixed(6)}`;
      onSelect({ address, latitude: point[0], longitude: point[1] });
      onClose();
    } catch {
      onSelect({ address: `${point[0].toFixed(6)}, ${point[1].toFixed(6)}`, latitude: point[0], longitude: point[1] });
      onClose();
    } finally { setBusy(false); }
  };

  if (!open) return null;
  return (
    <div className="map-picker__backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="map-picker" role="dialog" aria-modal="true" aria-labelledby="garage-map-title">
        <div className="map-picker__head">
          <div><h3 id="garage-map-title">{labels.title}</h3><p>{labels.hint}</p></div>
          <button type="button" className="map-picker__close" onClick={onClose} aria-label={labels.close}>×</button>
        </div>
        <form className="map-picker__search" onSubmit={searchPlace}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.searchPlaceholder} aria-label={labels.searchPlaceholder} />
          <button type="submit" disabled={busy}>{labels.search}</button>
        </form>
        <div className="map-picker__map" ref={mapNode} />
        <div className="map-picker__meta">
          <span>{labels.pinHint}</span>
          <button type="button" className="map-picker__locate" onClick={useMyLocation} disabled={busy}>◎ {labels.myLocation}</button>
        </div>
        {error && <p className="map-picker__error" role="alert">{error}</p>}
        <div className="map-picker__footer">
          <span dir="ltr">{point[0].toFixed(5)}, {point[1].toFixed(5)}</span>
          <button type="button" className="btn btn--pink" onClick={confirm} disabled={busy}>{busy ? labels.loading : labels.confirm}</button>
        </div>
      </section>
    </div>
  );
}

function Field({ id, label, full, children }) {
  return (
    <div className={`field ${full ? "field--full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

export default function JoinForm() {
  const { t } = useLang();
  const j = t.join;
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [mapOpen, setMapOpen] = useState(false);
  const [mapError, setMapError] = useState(false);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.latitude || !form.longitude) {
      setMapError(true);
      setMapOpen(true);
      return;
    }
    setMapError(false);
    setStatus("sending");
    timers.current.push(
      setTimeout(() => {
        setStatus("sent");
        setForm(initial);
        timers.current.push(setTimeout(() => setStatus("idle"), 3500));
      }, 900)
    );
  };

  return (
    <section className="join" id="join">
      <div className="container join__inner">
        <Reveal variant="right" className="join__text">
          <h2>{j.title}</h2>
          <p>{j.text}</p>
        </Reveal>

        <Reveal variant="left" className="join__cardWrap">
          <form className="join__card" onSubmit={onSubmit}>
            <h3>{j.formTitle}</h3>
            <p className="join__lead">{j.lead}</p>

            <div className="join__grid">
              <Field id="name" label={j.name.l}>
                <input id="name" name="name" value={form.name} onChange={onChange} placeholder={j.name.p} required />
              </Field>
              <Field id="phone" label={j.phone.l}>
                <input id="phone" name="phone" type="tel" dir="ltr" value={form.phone} onChange={onChange} placeholder={j.phone.p} required />
              </Field>

              <Field id="email" label={j.email.l}>
                <input id="email" name="email" type="email" dir="ltr" value={form.email} onChange={onChange} placeholder={j.email.p} required />
              </Field>
              <Field id="garageName" label={j.garage.l}>
                <input id="garageName" name="garageName" value={form.garageName} onChange={onChange} placeholder={j.garage.p} required />
              </Field>

              <Field id="address" label={j.address.l} full>
                <div className="address-picker">
                  <input
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={(e) => {
                      setForm({ ...form, address: e.target.value, latitude: "", longitude: "" });
                      setMapError(false);
                    }}
                    placeholder={j.address.p}
                    required
                  />
                  <button type="button" className="address-picker__button" onClick={() => setMapOpen(true)}>
                    <span aria-hidden="true">⌖</span> {form.latitude ? j.changeLocation : j.chooseLocation}
                  </button>
                </div>
                {form.latitude && <small className="address-picker__coords" dir="ltr">{Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}</small>}
                {mapError && <small className="address-picker__error">{j.locationRequired}</small>}
              </Field>

              <Field id="spots" label={j.spots.l}>
                <input id="spots" name="spots" type="number" min="1" value={form.spots} onChange={onChange} placeholder={j.spots.p} required />
              </Field>
              <Field id="type" label={j.type.l}>
                <select id="type" name="type" value={form.type} onChange={onChange} required>
                  <option value="" disabled>{j.type.p}</option>
                  <option value="covered">{j.covered}</option>
                  <option value="open">{j.open}</option>
                </select>
              </Field>
            </div>

            <button
              className={`btn btn--pink btn--block join__submit ${status === "sent" ? "is-sent" : ""}`}
              disabled={status === "sending"}
            >
              {status === "idle" && j.submit}
              {status === "sending" && <span className="spinner" aria-label={j.sending} />}
              {status === "sent" && j.sent}
            </button>

            <small className="join__note">{j.note}</small>
          </form>
          <GarageMapPicker
            open={mapOpen}
            onClose={() => setMapOpen(false)}
            initialPoint={form.latitude && form.longitude ? [Number(form.latitude), Number(form.longitude)] : null}
            onSelect={({ address, latitude, longitude }) => {
              setForm((current) => ({ ...current, address, latitude: String(latitude), longitude: String(longitude) }));
              setMapError(false);
            }}
            labels={j.map}
          />
        </Reveal>
      </div>
    </section>
  );
}
