"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { authFetch } from "@/lib/authFetch";

const API_BASE = "/backend";

type Permission = "admin" | "division_chief" | "admin_assistant" | "employee";

interface Division {
  _id: string;
  division_name: string;
  division_code: string;
}

interface FormState {
  fname: string;
  lname: string;
  username: string;
  email: string;
  permission: Permission;
  employee_id: string;
  division: string;
  section: string;
}

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    fname: "",
    lname: "",
    username: "",
    email: "",
    permission: "employee",
    employee_id: "",
    division: "",
    section: "",
  });
  const [divisions, setDivisions] = useState<Division[]>([]);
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
        const validPermissions = ["super_admin", "admin", "division_chief", "admin_assistant", "employee"];
        const rawPermission = data.permission ?? "employee";
        const permission = validPermissions.includes(rawPermission) ? rawPermission : "employee";
        setForm({
          fname: data.fname ?? "",
          lname: data.lname ?? "",
          username: data.username ?? "",
          email: data.email ?? "",
          permission,
          employee_id: data.employee_id ?? "",
          division: (typeof data.division === "object" && data.division !== null ? data.division._id : data.division) ?? "",
          section: data.section ?? "",
        });
      } catch {
        setLoadError("Unable to load user. Please go back and try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
    authFetch(`${API_BASE}/api/divisions`)
      .then((r) => r.json())
      .then((json) => setDivisions(json.data ?? []))
      .catch(() => {});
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
      const payload = {
        ...form,
        division: form.division || null,
        section: form.section || null,
      };
      const res = await authFetch(`${API_BASE}/api/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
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
                First Name <span className="text-red-500">*</span>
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
                Last Name <span className="text-red-500">*</span>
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
              Username <span className="text-red-500">*</span>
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
              Email <span className="text-red-500">*</span>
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
              htmlFor="employee_id"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Employee ID <span className="text-red-500">*</span>
            </label>
            <input
              id="employee_id"
              name="employee_id"
              type="text"
              value={form.employee_id}
              onChange={handleChange}
              required
              autoComplete="off"
              placeholder="Employee ID"
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="permission"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Permission <span className="text-red-500">*</span>
            </label>
            <select
              id="permission"
              name="permission"
              value={form.permission}
              onChange={handleChange}
              required
              className={fieldClass}
            >
              <option value="admin">Admin</option>
              <option value="division_chief">Division Chief</option>
              <option value="admin_assistant">Admin Assistant</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          {!["admin", "division_chief"].includes(form.permission) && (
            <>
          <div>
            <label
              htmlFor="division"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Division
            </label>
            <select
              id="division"
              name="division"
              value={form.division}
              onChange={handleChange}
              className={fieldClass}
            >
              <option value="">— Select division —</option>
              {divisions.map((d) => (
                <option key={d._id} value={d._id}>{d.division_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="section"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Section
            </label>
            <input
              id="section"
              name="section"
              type="text"
              value={form.section}
              onChange={handleChange}
              placeholder="Section"
              className={fieldClass}
            />
          </div>
            </>
          )}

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
