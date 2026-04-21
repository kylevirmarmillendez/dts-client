"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import { authFetch } from "@/lib/authFetch";

const API_BASE = "/backend";

interface Document {
  _id: string;
  document_name: string;
  version: string | null;
  document_type: string | null;
  description: string | null;
  owner: {
    _id: string;
    fname: string;
    lname: string;
    username: string;
    employee_id: string;
  } | null;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`${API_BASE}/api/documents`);
      if (!res.ok) throw new Error("Failed to fetch documents.");
      const json = await res.json();
      setDocuments(json.data);
    } catch {
      setError("Unable to load documents. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this document?")) return;
    setDeletingId(id);
    try {
      const res = await authFetch(`${API_BASE}/api/documents/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete document.");
      setDocuments((prev) => prev.filter((d) => d._id !== id));
    } catch {
      alert("Unable to delete document. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <DashboardLayout>
      <div className="px-6 py-10">
        <div className="w-full">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              Documents Registry
            </h1>
            <Link
              href="/documents/create"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
            >
              + New Document
            </Link>
          </div>

          {loading && (
            <p className="text-zinc-500 dark:text-zinc-400">Loading documents…</p>
          )}

          {error && (
            <p role="alert" className="text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {!loading && !error && documents.length === 0 && (
            <p className="text-zinc-500 dark:text-zinc-400">No documents found.</p>
          )}

          {!loading && !error && documents.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
              <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
                <thead className="bg-zinc-100 dark:bg-zinc-800">
                  <tr>
                    {["ID", "Owner", "Document Name", "Version", "Document Type", "Description", "Actions"].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                  {documents.map((doc) => (
                    <tr key={doc._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                      <td className="px-4 py-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                        {doc._id}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                        {doc.owner
                          ? `${doc.owner.fname} ${doc.owner.lname}`
                          : <span className="text-zinc-400 dark:text-zinc-600 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {doc.document_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                        {doc.version ?? <span className="text-zinc-400 dark:text-zinc-600 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                        {doc.document_type ?? <span className="text-zinc-400 dark:text-zinc-600 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 max-w-xs truncate">
                        {doc.description ?? <span className="text-zinc-400 dark:text-zinc-600 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/documents/${doc._id}/edit`}
                            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(doc._id)}
                            disabled={deletingId === doc._id}
                            className="font-medium text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                          >
                            {deletingId === doc._id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
