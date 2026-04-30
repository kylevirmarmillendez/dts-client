"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { authFetch } from "@/lib/authFetch";

const API_BASE = "/backend";

interface User {
  _id: string;
  fname: string;
  lname: string;
  username: string;
  employee_id: string;
  permission: string;
}

interface Division {
  _id: string;
  division_chief: { _id: string } | string | null;
}

interface FormState {
  division_name: string;
  division_code: string;
  division_chief: string;
}

export default function EditDivisionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    division_name: "",
    division_code: "",
    division_chief: "",
  });
  const [users, setUsers] = useState<User[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchDivision() {
      try {
        const res = await authFetch(`${API_BASE}/api/divisions/${id}`);
        if (!res.ok) throw new Error("Division not found.");
        const json = await res.json();
        const data = json.data ?? json;
        const currentChiefId =
          typeof data.division_chief === "object" && data.division_chief !== null
            ? data.division_chief._id
            : (data.division_chief ?? "");
        setForm({
          division_name: data.division_name ?? "",
          division_code: data.division_code ?? "",
          division_chief: currentChiefId,
        });

        const [usersJson, divisionsJson] = await Promise.all([
          authFetch(`${API_BASE}/api/users`).then((r) => r.json()),
          authFetch(`${API_BASE}/api/divisions`).then((r) => r.json()),
        ]);
        const allChiefs: User[] = (usersJson.data ?? []).filter(
          (u: User) => u.permission === "division_chief"
        );
        const takenIds = new Set<string>(
          (divisionsJson.data ?? []).map((d: Division) => {
            const dc = d.division_chief;
            return typeof dc === "object" && dc !== null ? dc._id : (dc ?? "");
          }).filter(Boolean)
        );
        // Allow the current chief to remain selectable
        setUsers(allChiefs.filter((u) => !takenIds.has(u._id) || u._id === currentChiefId));
      } catch {
        setLoadError("Unable to load division. Please go back and try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchDivision();
  }, [id]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await authFetch(`${API_BASE}/api/divisions/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          division_name: form.division_name,
          division_code: form.division_code,
          division_chief: form.division_chief || null,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? "Failed to update division.");
        return;
      }

      router.push("/divisions");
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
          <p className="text-zinc-500 dark:text-zinc-400">Loading division…</p>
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
              type="button"
              onClick={() => router.push("/divisions")}
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              ← Back to Divisions
            </button>
            <h1 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              Edit Division
            </h1>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <div>
              <label
                htmlFor="division_name"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Division Name <span className="text-red-500">*</span>
              </label>
              <input
                id="division_name"
                name="division_name"
                type="text"
                value={form.division_name}
                onChange={handleChange}
                required
                placeholder="Enter division name"
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="division_code"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Division Code <span className="text-red-500">*</span>
              </label>
              <input
                id="division_code"
                name="division_code"
                type="text"
                value={form.division_code}
                onChange={handleChange}
                required
                placeholder="e.g. ORD, FMD"
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="division_chief"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Division Chief <span className="text-red-500">*</span>
              </label>
              <select
                id="division_chief"
                name="division_chief"
                value={form.division_chief}
                onChange={handleChange}
                required
                className={fieldClass}
              >
                <option value="" disabled>— Select —</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.fname} {u.lname} ({u.employee_id})
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/divisions")}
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
