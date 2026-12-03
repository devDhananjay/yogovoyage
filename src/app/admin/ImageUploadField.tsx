"use client";

import { createContext, useContext, useId, useRef, useState } from "react";
import { Check, ImageIcon, LoaderCircle, Upload } from "lucide-react";
import Button from "@/components/Button";
import { cn } from "@/lib/utils";
import { adminRequest } from "./admin-request";

const formats = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const maxBytes = 5 * 1024 * 1024;

export const UploadActivity = createContext<{
  locked: boolean;
  onChange: (active: boolean) => void;
}>({
  locked: false,
  onChange: () => {},
});

export default function ImageUploadField({
  label,
  value,
  onChange,
  required,
  multiple = false,
  preview = "thumbnail",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  multiple?: boolean;
  preview?: "thumbnail" | "cover" | "avatar";
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const { locked, onChange: trackUpload } = useContext(UploadActivity);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string }>();
  const urls = (multiple ? value.split(",") : [value]).map((url) => url.trim()).filter(Boolean);

  async function upload(files: FileList | null) {
    if (!files?.length || locked || inFlight.current) return;

    inFlight.current = true;
    trackUpload(true);
    setUploading(true);
    setFeedback(undefined);
    const uploaded: string[] = [];

    try {
      const selection = Array.from(files);
      for (const file of multiple ? selection : selection.slice(0, 1)) {
        if (!formats.includes(file.type)) {
          throw new Error(`${file.name} must be a JPG, PNG, WEBP, or GIF.`);
        }
        if (file.size === 0 || file.size > maxBytes) {
          throw new Error(`${file.name} must be between 1 byte and 5 MB.`);
        }
        const body = new FormData();
        body.append("file", file);
        const data = await adminRequest<{ url: string }>(
          "/api/admin/upload",
          { method: "POST", body },
          "Upload failed. Please try again.",
        );
        if (!data.url) throw new Error("The upload did not return an image URL.");
        uploaded.push(data.url);
      }
      setFeedback({ error: false, text: multiple ? "Images uploaded" : "Image uploaded" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed.";
      setFeedback({
        error: true,
        text: uploaded.length ? `${uploaded.length} added. ${message}` : message,
      });
    } finally {
      if (uploaded.length) {
        onChange(multiple ? [...urls, ...uploaded].join(", ") : uploaded[0]);
      }
      if (inputRef.current) inputRef.current.value = "";
      setUploading(false);
      inFlight.current = false;
      trackUpload(false);
    }
  }

  return (
    <div className="admin-upload">
      <span className="admin-upload-label">{label}</span>
      <div
        className="admin-upload-drop"
        data-dragging={dragging}
        aria-busy={uploading}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = locked ? "none" : "copy";
          if (!locked) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={(event) => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          setDragging(false);
          void upload(event.dataTransfer.files);
        }}
      >
        {!multiple && (
          <ImagePreview key={urls[0] || "empty"} url={urls[0]} shape={preview} />
        )}
        <input
          ref={inputRef}
          type="file"
          accept={formats.join(",")}
          multiple={multiple}
          hidden
          aria-label={`${label} file`}
          onChange={(event) => {
            void upload(event.target.files);
            event.target.value = "";
          }}
        />
        <div className="min-w-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={locked || uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? <LoaderCircle className="size-4 motion-safe:animate-spin" /> : <Upload className="size-4" />}
            {uploading ? "Uploading…" : multiple ? "Add images" : urls.length ? "Replace image" : "Upload image"}
          </Button>
          <p className="mt-1.5 text-xs text-slate-600">Drop files here · JPG, PNG, WEBP, GIF · up to 5 MB each</p>
        </div>
      </div>
      {multiple && urls.length > 0 && (
        <div className="admin-upload-gallery">
          {[...new Set(urls)].map((url) => <ImagePreview key={url} url={url} shape="cover" />)}
        </div>
      )}
      <label className="block space-y-1" htmlFor={id}>
        <span className="text-xs font-medium text-slate-600">
          {multiple ? "Image URLs (comma separated)" : "Image URL"}
        </span>
        {multiple ? (
          <textarea
            id={id}
            className="admin-field admin-upload-urls"
            value={value}
            required={required}
            readOnly={locked}
            onChange={(event) => { setFeedback(undefined); onChange(event.target.value); }}
          />
        ) : (
          <input
            id={id}
            className="admin-field"
            value={value}
            required={required}
            readOnly={locked}
            onChange={(event) => { setFeedback(undefined); onChange(event.target.value); }}
          />
        )}
      </label>
      {feedback && (
        <p role={feedback.error ? "alert" : "status"} className={cn(
          "flex items-center gap-1.5 text-xs font-semibold",
          feedback.error ? "text-red-700" : "text-emerald-700",
        )}>
          {!feedback.error && <Check className="size-3.5" aria-hidden="true" />}
          {feedback.text}
        </p>
      )}
    </div>
  );
}

function ImagePreview({
  url,
  shape,
}: {
  url?: string;
  shape: "thumbnail" | "cover" | "avatar";
}) {
  const [failed, setFailed] = useState(false);
  const canPreview = url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url));
  return (
    <div className="admin-upload-preview" data-shape={shape}>
      {canPreview && !failed ? (
        // The editor previews the actual URL, including files added moments ago.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Image preview" onError={() => setFailed(true)} />
      ) : (
        <span className="flex flex-col items-center gap-1 px-2 text-center text-[10px] font-medium text-slate-600">
          <ImageIcon className="size-4" aria-hidden="true" />
          {url ? "Preview unavailable" : "No image yet"}
        </span>
      )}
    </div>
  );
}
