"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import { authFetch } from "@/lib/authFetch";

const API_BASE = "/backend";

interface Division {
  _id: string;
  division_name: string;
  division_code: string;
  division_chief: {
    _id: string;
    fname: string;
    lname: string;
    username: string;
    employee_id: string;
  } | null;
}

export default function DivisionsPage() {
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchDivisions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`${API_BASE}/api/divisions`);
      if (!res.ok) throw new Error("Failed to fetch divisions.");
      const json = await res.json();
      setDivisions(json.data);
    } catch {
      setError("Unable to load divisions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDivisions();
  }, [fetchDivisions]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this division?")) return;
    setDeletingId(id);
    try {
      const res = await authFetch(`${API_BASE}/api/divisions/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete division.");
      setDivisions((prev) => prev.filter((d) => d._id !== id));
    } catch {
      alert("Unable to delete division. Please try again.");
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
              Divisions
            </h1>
            <Link
              href="/divisions/create"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
            >
              + New Division
            </Link>
          </div>

          {loading && (
            <p className="text-zinc-500 dark:text-zinc-400">Loading divisions…</p>
          )}

          {error && (
            <p role="alert" className="text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {!loading && !error && divisions.length === 0 && (
            <p className="text-zinc-500 dark:text-zinc-400">No divisions found.</p>
          )}

          {!loading && !error && divisions.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
              <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700">
                <thead className="bg-zinc-100 dark:bg-zinc-800">
                  <tr>
                    {["ID", "Division Name", "Division Code", "Division Chief", "Actions"].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                  {divisions.map((division) => (
                    <tr key={division._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                      <td className="px-4 py-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                        {division._id}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {division.division_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                        {division.division_code}
                      </td>
                      <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                        {division.division_chief
                          ? `${division.division_chief.fname} ${division.division_chief.lname}`
                          : <span className="text-zinc-400 dark:text-zinc-600 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/divisions/${division._id}/edit`}
                            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(division._id)}
                            disabled={deletingId === division._id}
                            className="font-medium text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                          >
                            {deletingId === division._id ? "Deleting…" : "Delete"}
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
