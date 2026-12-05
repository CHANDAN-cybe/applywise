import Card from "@/components/ui/Card";
import { STATUSES } from "@/lib/constants";

const BAR_COLORS = {
  wishlist: "bg-slate-400",
  applied: "bg-blue-500",
  interview: "bg-amber-500",
  offer: "bg-emerald-500",
  rejected: "bg-red-400",
};

// A simple horizontal breakdown of applications per stage (no chart library needed).
export default function PipelineBar({ stats }) {
  return (
    <Card title="Your pipeline">
      {stats.total === 0 ? (
        <p className="text-sm text-slate-500">Nothing to show yet.</p>
      ) : (
        <>
          <div className="flex h-3 overflow-hidden rounded-full bg-slate-100" role="img" aria-label="Applications by stage">
            {STATUSES.map(({ value }) =>
              stats.byStatus[value] > 0 ? (
                <div key={value} className={BAR_COLORS[value]} style={{ width: `${(stats.byStatus[value] / stats.total) * 100}%` }} />
              ) : null
            )}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-5">
            {STATUSES.map(({ value, label }) => (
              <li key={value} className="flex items-center gap-2 text-slate-600">
                <span className={`h-2.5 w-2.5 rounded-full ${BAR_COLORS[value]}`} />
                {label}
                <span className="ml-auto font-semibold text-slate-900 sm:ml-1">{stats.byStatus[value]}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
