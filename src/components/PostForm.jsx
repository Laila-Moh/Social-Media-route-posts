import { useState } from "react";

export default function PostForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Post",
}) {
  const [body, setBody] = useState(initial?.body || "");
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    if (!body.trim() && !image && !initial?.image) {
      setError("Write something or choose an image first.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await onSubmit({ body: body.trim(), image });
      if (!initial) {
        setBody("");
        setImage(null);
        form.reset();
      }
    } catch (submitError) {
      setError(submitError.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      {error && <p className="error">{error}</p>}

      <textarea
        rows={3}
        placeholder="What's on your mind?"
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />

      <input
        type="file"
        accept="image/*"
        onChange={(event) => setImage(event.target.files?.[0] || null)}
      />

      <div className="row">
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn ghost"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
