"use client";

import { useState } from "react";

// Chip-style input for lists of strings (skills). Type a value and press Enter or comma.
export default function TagInput({ label, tags, onChange, error, placeholder = "Type a skill and press Enter" }) {
  const [draft, setDraft] = useState("");

  const addTag = (raw) => {
    const value = raw.trim();
    if (!value) return;
    if (tags.some((t) => t.toLowerCase() === value.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...tags, value]);
    setDraft("");
  };

  const removeTag = (tag) => onChange(tags.filter((t) => t !== tag));

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && !draft && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  return (
    <div>
      {label && <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>}
      <div
        className={`flex flex-wrap items-center gap-2 rounded-lg border bg-white px-2 py-2 focus-within:ring-2 focus-within:ring-brand-200 ${
          error ? "border-red-400" : "border-slate-300 focus-within:border-brand-500"
        }`}
      >
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="rounded text-brand-500 hover:text-brand-700"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(draft)}
          placeholder={tags.length === 0 ? placeholder : "Add another…"}
          className="min-w-[8rem] flex-1 border-0 bg-transparent px-1 py-1 text-sm focus:outline-none"
        />
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
