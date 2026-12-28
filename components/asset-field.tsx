"use client";

import { useState } from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";

export function AssetField({ name, label, initialUrl = "", prefix = "site" }: {
  name: string;
  label: string;
  initialUrl?: string;
  prefix?: string;
}) {
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError("Choose an image up to 5 MB.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("prefix", prefix);
      const response = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Image upload failed.");
      setUrl(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="asset-field">
      <label className="field">
        <span>{label}</span>
        <span className="file-control">
          <ImagePlus size={16} />
          <span>{busy ? "Uploading…" : url ? "Replace image" : "Choose image"}</span>
          {busy && <LoaderCircle size={15} className="spin" />}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={(event) => upload(event.target.files?.[0])} />
        </span>
      </label>
      <input type="hidden" name={name} value={url} />
      {url && <a className="asset-preview-link" href={url} target="_blank" rel="noreferrer">Current image ↗</a>}
      {error && <span className="form-error" role="alert">{error}</span>}
    </div>
  );
}

