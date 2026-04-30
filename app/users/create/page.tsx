"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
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
  password: string;
  permission: Permission;
  employee_id: string;
  division: string;
  section: string;
}

const defaultForm: FormState = {
  fname: "",
  lname: "",
  username: "",
  email: "",
  password: "",
  permission: "employee",
  employee_id: "",
  division: "",
  section: "",
};

export default function CreateUserPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(defaultForm);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    authFetch(`${API_BASE}/api/divisions`)
      .then((r) => r.json())
      .then((json) => setDivisions(json.data ?? []))
      .catch(() => {});
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (form.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        division: form.division || null,
        section: form.section || null,
      };
      const res = await authFetch(`${API_BASE}/api/users`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? "Failed to create user.");
        return;
      }

      router.push("/users");
    } catch {
      
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400";

  return (
    <DashboardLayout>
    <main className="px-6 py-10">
      <div className="mx-auto max-w-lg">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => router.push("/users")}
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← Back to Users
          </button>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Create User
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
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
              placeholder="Password"
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="Confirm password"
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
            disabled={loading}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
          >
            {loading ? "Creating…" : "Create User"}
          </button>
        </form>
      </div>
    </main>
    </DashboardLayout>
  );
}
