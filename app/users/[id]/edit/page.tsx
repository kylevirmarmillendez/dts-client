"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { authFetch } from "@/lib/authFetch";

const API_BASE = "http://localhost:8000";

type Permission = "admin" | "user" | "viewer";

interface FormState {
  fname: string;
  lname: string;
  username: string;
  email: string;
  permission: Permission;
}

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    fname: "",
    lname: "",
    username: "",
    email: "",
    permission: "user",
  });
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await authFetch(`${API_BASE}/api/users/${id}`);
        if (!res.ok) throw new Error("User not found.");
        const json = await res.json();
        const data = json.data ?? json;
        setForm({
          fname: data.fname ?? "",
          lname: data.lname ?? "",
          username: data.username ?? "",
          email: data.email ?? "",
          permission: data.permission ?? "user",
        });
      } catch {
        setLoadError("Unable to load user. Please go back and try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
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
      const res = await authFetch(`${API_BASE}/api/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? "Failed to update user.");
        return;
      }

      router.push("/users");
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
          <p className="text-zinc-500 dark:text-zinc-400">Loading user…</p>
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
            onClick={() => router.push("/users")}
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← Back to Users
          </button>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Edit User
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-800"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="fname"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                First Name
              </label>
              <input
                id="fname"
                name="fname"
                type="text"
                value={form.fname}
                onChange={handleChange}
                required
                placeholder="First name"
                className={fieldClass}
              />
            </div>
            <div>
              <label
                htmlFor="lname"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Last Name
              </label>
              <input
                id="lname"
                name="lname"
                type="text"
                value={form.lname}
                onChange={handleChange}
                required
                placeholder="Last name"
                className={fieldClass}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="username"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              required
              autoComplete="off"
              placeholder="Username"
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="Email address"
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="permission"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Permission
            </label>
            <select
              id="permission"
              name="permission"
              value={form.permission}
              onChange={handleChange}
              className={fieldClass}
            >
              <option value="admin">Admin</option>
              <option value="user">User</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
    </DashboardLayout>
  );
}
