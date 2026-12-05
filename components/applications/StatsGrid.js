import Card from "@/components/ui/Card";

function Stat({ label, value, hint, accent }) {
  return (
    <Card>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${accent}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </Card>
  );
}

export default function StatsGrid({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Stat label="Total tracked" value={stats.total} hint={`${stats.byStatus.wishlist} on wishlist`} accent="text-slate-900" />
      <Stat label="Applied" value={stats.submitted} hint="Excludes wishlist" accent="text-blue-600" />
      <Stat label="Interviews" value={stats.byStatus.interview} hint={`${stats.byStatus.offer} offer(s)`} accent="text-amber-600" />
      <Stat label="Response rate" value={`${stats.responseRate}%`} hint="Interview, offer or rejection" accent="text-emerald-600" />
    </div>
  );
}
