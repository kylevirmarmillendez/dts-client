"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { authFetch } from "@/lib/authFetch";

const API_BASE = "/backend";

const DOCUMENT_TYPES = ["Service Order", "Memorandum", "DTR", "Accomplishment Report", "Other"] as const;

interface FormState {
  document_name: string;
  document_type: string;
  description: string;
}

export default function EditDocumentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    document_name: "",
    document_type: "",
    description: "",
  });
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchDocument() {
      try {
        const res = await authFetch(`${API_BASE}/api/documents/${id}`);
        if (!res.ok) throw new Error("Document not found.");
        const json = await res.json();
        const data = json.data ?? json;
        setForm({
          document_name: data.document_name ?? "",
          document_type: data.document_type ?? "",
          description: data.description ?? "",
        });
      } catch {
        setLoadError("Unable to load document. Please go back and try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchDocument();
  }, [id]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      document_name: form.document_name,
      document_type: form.document_type || null,
      description: form.description || null,
    };

    try {
      const res = await authFetch(`${API_BASE}/api/documents/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? "Failed to update document.");
        return;
      }

      router.push("/documents");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400";

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-1 items-center justify-center py-20">
          <p className="text-zinc-500 dark:text-zinc-400">Loading document…</p>
        </div>
      </DashboardLayout>
    );
  }

  if (loadError) {
    return (
      <DashboardLayout>
        <div className="flex flex-1 items-center justify-center py-20">
          <p role="alert" className="text-red-600 dark:text-red-400">
            {loadError}
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <main className="px-6 py-10">
        <div className="mx-auto max-w-lg">
          <div className="mb-6">
            <button
              onClick={() => router.push("/documents")}
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              ← Back to Documents Registry
            </button>
            <h1 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              Edit Document
            </h1>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <div>
              <label
                htmlFor="document_name"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Document Name <span className="text-red-500">*</span>
              </label>
              <input
                id="document_name"
                name="document_name"
                type="text"
                value={form.document_name}
                onChange={handleChange}
                required
                placeholder="Enter document name"
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="document_type"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Document Type <span className="text-red-500">*</span>
              </label>
              <select
                id="document_type"
                name="document_type"
                value={form.document_type}
                onChange={handleChange}
                required
                className={fieldClass}
              >
                <option value="" disabled>— Select type —</option>
                {DOCUMENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Description{" "}
                <span className="text-zinc-400 dark:text-zinc-500 font-normal">
                  (optional)
                </span>
              </label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe what this document is about…"
                className={fieldClass}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/documents")}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </DashboardLayout>
  );
}
