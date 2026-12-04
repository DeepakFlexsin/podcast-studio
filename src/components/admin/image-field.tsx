"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { uploadFile } from "@/lib/upload-client";

/**
 * Upload an image (or paste a URL). The URL is submitted with the form
 * via a hidden input named `name`.
 */
export function ImageField({ name, label, defaultValue, aspect = "aspect-video", value, onChange }: {
  name: string;
  label: string;
  defaultValue?: string | null;
  aspect?: string;
  /** Optional controlled mode. */
  value?: string;
  onChange?: (url: string) => void;
}) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const url = value ?? inner;
  const setUrl = (u: string) => (onChange ? onChange(u) : setInner(u));
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const pending = progress !== null;
  const fileRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div
        className={`group relative ${aspect} overflow-hidden rounded-2xl border border-dashed border-border bg-bg transition-colors hover:border-accent`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFile(e.dataTransfer.files?.[0]);
        }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary URLs
          <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-fg-muted">
            <ImagePlus className="h-6 w-6" aria-hidden />
            Drop an image or click Upload
          </div>
        )}
        {pending && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-bg/70 text-sm">
            <Loader2 className="h-6 w-6 animate-spin text-accent" aria-hidden />
            {progress}%
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-fg/40"
        >
          <ImagePlus className="h-4 w-4" aria-hidden /> Upload
        </button>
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
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0] ?? undefined)}
        />
      </div>
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="…or paste an image URL"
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

/** Multi-image gallery: uploads append URLs to a newline-separated list. */
export function GalleryField({ name, defaultValue }: { name: string; defaultValue?: string }) {
  const [urls, setUrls] = useState<string[]>((defaultValue ?? "").split("\n").map((s) => s.trim()).filter(Boolean));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setPending(true);
    for (const file of Array.from(files)) {
      try {
        const res = await uploadFile(file);
        setUrls((u) => [...u, res.url]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      }
    }
    setPending(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium">Gallery images</span>
      <input type="hidden" name={name} value={urls.join("\n")} />
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {urls.map((u, i) => (
          <li key={u + i} className="group relative aspect-square overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
            <img src={u} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => setUrls((list) => list.filter((_, j) => j !== i))}
              aria-label={`Remove image ${i + 1}`}
              className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border text-xs text-fg-muted hover:border-accent hover:text-accent"
          >
            {pending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <ImagePlus className="h-5 w-5" aria-hidden />}
            Add images
          </button>
        </li>
      </ul>
      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
