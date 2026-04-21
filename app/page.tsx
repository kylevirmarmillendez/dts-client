import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";

const API_BASE = "http://localhost:8000";

async function getUserCount(): Promise<number | null> {
  try {
    const res = await fetch(`${API_BASE}/api/users`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    return Array.isArray(json.data) ? json.data.length : null;
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const userCount = await getUserCount();

  return (
    <DashboardLayout>
      <div className="px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Welcome to the Document Tracking System.
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Total Users
            </p>
            <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {userCount !== null ? userCount : "—"}
            </p>
            <Link
              href="/users"
              className="mt-4 inline-block text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              View all users →
            </Link>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mt-10">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/users/create"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              + New User
            </Link>
            <Link
              href="/users"
              className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
            >
              Manage Users
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

