"use client";

import { useRef, useState } from "react";
import { Camera, Film, Loader2, Trash2, Upload } from "lucide-react";
import { uploadFile } from "@/lib/upload-client";

type Meta = { format: "vertical" | "horizontal" | "square"; duration: string };

function fmt(sec: number) {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Video upload with progress. After upload it reads the video's size and
 * length (→ onMeta, to auto-fill format + duration) and can grab a frame as
 * the poster image (→ onPoster).
 */
export function VideoField({ name, label, hint, defaultValue, onMeta, onPoster }: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string | null;
  onMeta?: (m: Meta) => void;
  onPoster?: (url: string) => void;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const onFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const res = await uploadFile(file, setProgress);
      setUrl(res.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setProgress(null);
    }
  };

  const capturePoster = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    setCapturing(true);
    setError(null);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      canvas.getContext("2d")!.drawImage(v, 0, 0);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
      if (!blob) throw new Error("Couldn't capture this frame.");
      const res = await uploadFile(new File([blob], "poster.jpg", { type: "image/jpeg" }));
      onPoster?.(res.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Capture failed");
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="text-xs text-fg-muted">{hint}</span>}
      <input type="hidden" name={name} value={url} />

      <div
        className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-black/40 transition-colors hover:border-accent"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFile(e.dataTransfer.files?.[0]);
        }}
      >
        {url ? (
          <video
            ref={videoRef}
            src={url}
            controls
            playsInline
            preload="metadata"
            crossOrigin={url.startsWith("http") ? "anonymous" : undefined}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              const r = v.videoWidth / v.videoHeight;
              onMeta?.({
                format: r < 0.9 ? "vertical" : r > 1.1 ? "horizontal" : "square",
                duration: Number.isFinite(v.duration) ? fmt(v.duration) : "",
              });
            }}
            className="max-h-[420px] w-full bg-black object-contain"
          />
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center gap-2 text-sm text-fg-muted">
            <Film className="h-7 w-7" aria-hidden />
            Drop a video here or click Upload
            <span className="text-xs">MP4, WebM or MOV · up to 300 MB</span>
          </div>
        )}
        {progress !== null && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-bg/80">
            <Loader2 className="h-6 w-6 animate-spin text-accent" aria-hidden />
            <div className="h-2 w-2/3 overflow-hidden rounded-full bg-fg/10">
              <div className="h-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-sm">Uploading… {progress}%</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={progress !== null}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-fg/40"
        >
          <Upload className="h-4 w-4" aria-hidden /> {url ? "Replace" : "Upload"}
        </button>
        {url && onPoster && (
          <button
            type="button"
            onClick={capturePoster}
            disabled={capturing}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-fg/40"
          >
            {capturing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Camera className="h-4 w-4" aria-hidden />}
            Use current frame as thumbnail
          </button>
        )}
        {url && (
          <button
            type="button"
            onClick={() => setUrl("")}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm text-fg-muted hover:text-red-500"
          >
            <Trash2 className="h-4 w-4" aria-hidden /> Remove
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0] ?? undefined)}
        />
      </div>
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="…or paste a direct .mp4 / .webm URL"
        aria-label={`${label} URL`}
        className="rounded-xl border border-border bg-bg px-3 py-2 text-xs text-fg-muted focus:border-accent focus:outline-none"
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
