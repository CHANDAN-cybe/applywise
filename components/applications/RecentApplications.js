import Link from "next/link";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/applications/StatusBadge";
import { timeAgo } from "@/lib/utils";

export default function RecentApplications({ applications }) {
  const recent = [...applications].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, 5);

  return (
    <Card
      title="Recent activity"
      action={
        <Link href="/applications" className="text-sm font-medium text-brand-700 hover:underline">
          View all
        </Link>
      }
    >
      <ul className="divide-y divide-slate-100">
        {recent.map((app) => (
          <li key={app.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <Link href={`/applications/${app.id}`} className="block truncate text-sm font-medium text-slate-900 hover:text-brand-700">
                {app.role}
              </Link>
              <p className="truncate text-xs text-slate-500">
                {app.company} · updated {timeAgo(app.updatedAt)}
              </p>
            </div>
            <StatusBadge status={app.status} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
