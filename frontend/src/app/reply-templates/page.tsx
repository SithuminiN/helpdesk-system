"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useCurrentUser } from "@/context/UserContext";
import { ticketApi } from "@/lib/api";
import type { ReplyTemplate } from "@/types/ticket";

export default function ReplyTemplatesPage() {
  const { currentUser } = useCurrentUser();
  const isStaff = currentUser.role === "AGENT" || currentUser.role === "ADMIN";

  const [templates, setTemplates] = useState<ReplyTemplate[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isStaff) return;
    ticketApi.getTemplates().then(setTemplates).catch(() => {});
  }, [isStaff, currentUser.id]);

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-800">
          Saved reply templates are only available to Agents and Admin.
        </div>
      </div>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !body.trim()) {
      setError("Title and message are required.");
      return;
    }
    setSaving(true);
    try {
      const created = await ticketApi.createTemplate(title.trim(), body.trim());
      setTemplates((prev) => [created, ...prev]);
      setTitle("");
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await ticketApi.deleteTemplate(id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-4 text-lg font-bold text-slate-900">
        Saved Reply Templates
      </h1>

      <div className="grid gap-6 md:grid-cols-3">
        <form
          onSubmit={handleCreate}
          className="h-fit space-y-3 rounded-lg border border-slate-200 bg-white p-4"
        >
          <h2 className="text-sm font-semibold text-slate-800">Add Template</h2>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Template title"
            className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Template message..."
            className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
          />
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded bg-indigo-600 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Template"}
          </button>
        </form>

        <div className="space-y-3 md:col-span-2">
          {templates.map((t) => (
            <div
              key={t.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">{t.title}</h3>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  aria-label={`Delete ${t.title}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">
                {t.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

