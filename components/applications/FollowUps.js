import Link from "next/link";
import Card from "@/components/ui/Card";
import { daysSince } from "@/lib/utils";

// Applications still in "Applied" after a week without news: a gentle nudge to follow up.
export default function FollowUps({ applications, afterDays = 7 }) {
  const due = applications
    .filter((app) => app.status === "applied" && daysSince(app.appliedDate) >= afterDays)
    .sort((a, b) => (a.appliedDate || "").localeCompare(b.appliedDate || ""));

  return (
    <Card title="⏰ Time to follow up">
      {due.length === 0 ? (
        <p className="text-sm text-slate-500">You&apos;re all caught up. Nothing has been waiting longer than {afterDays} days.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {due.map((app) => (
            <li key={app.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <Link href={`/applications/${app.id}`} className="block truncate text-sm font-medium text-slate-900 hover:text-brand-700">
                  {app.role}
                </Link>
                <p className="truncate text-xs text-slate-500">{app.company}</p>
              </div>
              <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                {daysSince(app.appliedDate)} days
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
