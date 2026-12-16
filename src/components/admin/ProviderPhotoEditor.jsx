import { useEffect, useRef, useState } from "react";
import { PHOTO_FRAME, readPhoto, uploadProviderPhoto } from "../../lib/uploadProviderPhoto";

const { width: W, height: H } = PHOTO_FRAME;
const MAX_ZOOM = 3;
const KEY_STEP = 10;

// Keeps the image covering the whole frame: no empty edges.
function clamp(pos, size) {
  return {
    x: Math.min(0, Math.max(W - size.width, pos.x)),
    y: Math.min(0, Math.max(H - size.height, pos.y)),
  };
}

/**
 * Lets an admin choose, frame and upload a provider photo.
 * Saving uploads the photo and calls onSave(url); the parent stores the URL.
 */
export default function ProviderPhotoEditor({ providerId, providerName, currentPhoto, onSave }) {
  const [bitmap, setBitmap] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [status, setStatus] = useState("idle"); // idle | saving | saved | error
  const [error, setError] = useState("");
  const fileInput = useRef(null);
  const drag = useRef(null);

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const base = bitmap ? Math.max(W / bitmap.width, H / bitmap.height) : 1;
  const size = bitmap
    ? { width: bitmap.width * base * zoom, height: bitmap.height * base * zoom }
    : { width: W, height: H };

  async function choose(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again after cancelling
    if (!file) return;
    setError("");
    setStatus("idle");
    try {
      const bmp = await readPhoto(file);
      const fit = Math.max(W / bmp.width, H / bmp.height);
      const w = bmp.width * fit;
      const h = bmp.height * fit;
      setBitmap(bmp);
      setPreviewUrl(URL.createObjectURL(file));
      setZoom(1);
      // Centered left to right; nearer the top for tall photos, where faces usually are.
      setPos(clamp({ x: (W - w) / 2, y: (H - h) * 0.25 }, { width: w, height: h }));
    } catch (err) {
      setError(err.message);
    }
  }

  function changeZoom(next) {
    const z = Math.min(MAX_ZOOM, Math.max(1, next));
    const newSize = { width: bitmap.width * base * z, height: bitmap.height * base * z };
    // Zoom around the frame's center so the face stays put.
    const ratio = newSize.width / size.width;
    setPos(clamp({ x: W / 2 - (W / 2 - pos.x) * ratio, y: H / 2 - (H / 2 - pos.y) * ratio }, newSize));
    setZoom(z);
  }

  function onPointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startY: e.clientY, from: pos };
  }
  function onPointerMove(e) {
    if (!drag.current) return;
    const { startX, startY, from } = drag.current;
    setPos(clamp({ x: from.x + e.clientX - startX, y: from.y + e.clientY - startY }, size));
  }
  function onPointerUp() {
    drag.current = null;
  }

  function onKeyDown(e) {
    const moves = { ArrowLeft: [KEY_STEP, 0], ArrowRight: [-KEY_STEP, 0], ArrowUp: [0, KEY_STEP], ArrowDown: [0, -KEY_STEP] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      setPos(clamp({ x: pos.x + dx, y: pos.y + dy }, size));
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      changeZoom(zoom + 0.1);
    } else if (e.key === "-") {
      e.preventDefault();
      changeZoom(zoom - 0.1);
    }
  }

  function cancel() {
    setBitmap(null);
    setPreviewUrl(null);
    setError("");
  }

  async function save() {
    setStatus("saving");
    setError("");
    try {
      const url = await uploadProviderPhoto(bitmap, { ...pos, ...size }, providerId);
      await onSave(url);
      setBitmap(null);
      setPreviewUrl(null);
      setStatus("saved");
    } catch (err) {
      console.error("Could not save photo:", err);
      setError(
        err.code === "storage/unauthorized"
          ? "You don’t have permission to upload provider photos."
          : "Couldn’t save the photo. Check your connection and try again."
      );
      setStatus("error");
    }
  }

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-6 mb-6">
      <h2 className="font-semibold text-gray-900">Photo</h2>

      {!bitmap ? (
        <div className="flex flex-col sm:flex-row gap-6 mt-3 items-start">
          <img
            src={currentPhoto}
            alt={`Current photo of ${providerName}`}
            width={W}
            height={H}
            className="w-[165px] h-[195px] rounded-2xl object-cover shadow-sm"
          />
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              A clear, well-lit photo where their face is easy to see works best. You’ll be able to
              frame it before saving. Saving puts it on the site right away.
            </p>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              onChange={choose}
              className="sr-only"
              id="provider-photo-file"
            />
            <label
              htmlFor="provider-photo-file"
              className="inline-block cursor-pointer rounded-lg border border-sky-700 text-sky-700 px-4 py-2 font-medium hover:bg-sky-50"
            >
              Choose a new photo
            </label>
            {status === "saved" && <p className="text-sm text-emerald-700">Photo saved. Live on the site now.</p>}
            {error && <p className="text-sm text-red-700">{error}</p>}
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-6 mt-3 items-start">
          <div
            role="group"
            tabIndex={0}
            aria-label="Photo framing. Drag, or use the arrow keys to move the photo and plus or minus to zoom."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            style={{ width: W, height: H }}
            className="relative shrink-0 overflow-hidden rounded-2xl bg-gray-100 cursor-move touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
          >
            <img
              src={previewUrl}
              alt=""
              draggable={false}
              style={{ position: "absolute", left: pos.x, top: pos.y, width: size.width, height: size.height, maxWidth: "none" }}
            />
          </div>
          <div className="space-y-4 w-full">
            <p className="text-sm text-gray-600">
              Drag the photo to frame it. This is exactly how it will look on the site.
            </p>
            <div>
              <label htmlFor="photo-zoom" className="block text-sm font-semibold text-gray-900">
                Zoom
              </label>
              <input
                id="photo-zoom"
                type="range"
                min={1}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                onChange={(e) => changeZoom(Number(e.target.value))}
                className="w-full max-w-xs accent-sky-700"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={save}
                disabled={status === "saving"}
                className="rounded-lg bg-sky-700 text-white px-4 py-2 font-medium hover:bg-sky-800 disabled:opacity-50"
              >
                {status === "saving" ? "Saving…" : "Save photo"}
              </button>
              <button
                type="button"
                onClick={cancel}
                disabled={status === "saving"}
                className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
            {error && <p className="text-sm text-red-700">{error}</p>}
          </div>
        </div>
      )}
    </section>
  );
}
