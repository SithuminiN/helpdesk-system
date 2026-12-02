"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { ApiClientError } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import { formatLocalDateTime } from "@/lib/formatDate";
import type { ReplyTemplate } from "@/types/helpdesk";

export default function ReplyTemplatesPage() {
  const { currentUser } = useRole();
  const isStaff =
    currentUser.role === "Agent" || currentUser.role === "Admin";

  const [templates, setTemplates] = useState<ReplyTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadTemplates = useCallback(async () => {
    if (!isStaff) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await frontend3Api.getReplyTemplates();
      setTemplates(data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load reply templates."
      );
    } finally {
      setLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    loadTemplates();
  }, [currentUser.id, loadTemplates]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setBody("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    if (!title.trim() || !body.trim()) {
      setFormFeedback({
        type: "error",
        text: "Both template title and body are required.",
      });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const updated = await frontend3Api.updateReplyTemplate(editingId, {
          title: title.trim(),
          body: body.trim(),
        });
        setTemplates((prev) =>
          prev.map((t) => (t.id === editingId ? updated : t))
        );
        setFormFeedback({
          type: "success",
          text: "Reply template updated.",
        });
      } else {
        const created = await frontend3Api.createReplyTemplate({
          title: title.trim(),
          body: body.trim(),
        });
        setTemplates((prev) => [created, ...prev]);
        setFormFeedback({
          type: "success",
          text: "Reply template created.",
        });
      }
      resetForm();
    } catch (err) {
      setFormFeedback({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to save template.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await frontend3Api.deleteReplyTemplate(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setFormFeedback({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to delete template.",
      });
    }
  };

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center">
          <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-amber-600" />
          <h1 className="text-base font-bold text-slate-900">
            Staff Access Only
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Saved reply templates are available only to Agents and Admin. Switch
            your role in the top bar to manage templates.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Saved Reply Templates
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Create reusable responses for Agents &amp; Admin. Supports{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
              {"{{customerName}}"}
            </code>{" "}
            and{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
              {"{{ticketNumber}}"}
            </code>{" "}
            placeholders.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5"
        >
          <h2 className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <Plus className="h-4 w-4 text-indigo-600" />
            {editingId ? "Edit Reply Template" : "New Reply Template"}
          </h2>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="tpl-title"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Template Title
              </label>
              <input
                id="tpl-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Request Browser Logs"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="tpl-body"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Template Message
              </label>
              <textarea
                id="tpl-body"
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Hi {{customerName}}, ..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {formFeedback && (
            <div
              className={`mt-3 flex items-center gap-1.5 text-xs ${
                formFeedback.type === "error"
                  ? "text-rose-600"
                  : "text-emerald-700"
              }`}
            >
              {formFeedback.type === "error" ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{formFeedback.text}</span>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Template"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Template List */}
        <div className="space-y-3 lg:col-span-7">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
              Loading reply templates...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-xs text-rose-700">
              {error}
            </div>
          ) : templates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              No saved reply templates yet. Create your first one on the left.
            </div>
          ) : (
            templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {tpl.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Created by {tpl.createdByName} &middot;{" "}
                      {formatLocalDateTime(tpl.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(tpl.id);
                        setTitle(tpl.title);
                        setBody(tpl.body);
                        setFormFeedback(null);
                      }}
                      aria-label={`Edit ${tpl.title}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tpl.id)}
                      aria-label={`Delete ${tpl.title}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-700">
                  {tpl.body}
                </pre>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

