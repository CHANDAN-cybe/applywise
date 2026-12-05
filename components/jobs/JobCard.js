import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { timeAgo } from "@/lib/utils";

// Presentational card for one job from the Remotive API.
export default function JobCard({ job, tracked, onTrack }) {
  const { title, company, logo, location, salary, jobType, tags, publishedAt, url } = job;

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex gap-3">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-lg border border-slate-100 object-contain" />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-500">
            {company?.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">{title}</h3>
          <p className="truncate text-sm text-slate-600">{company}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge>🌍 {location}</Badge>
        {jobType && <Badge tone="blue" className="capitalize">{jobType}</Badge>}
        {salary && <Badge tone="green">{salary}</Badge>}
      </div>

      {tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {tags.slice(0, 4).map((tag) => (
            <li key={tag}>
              <Badge tone="brand">{tag}</Badge>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-xs text-slate-400">Posted {timeAgo(publishedAt)}</p>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <Button size="sm" variant={tracked ? "secondary" : "primary"} disabled={tracked} onClick={() => onTrack(job)}>
          {tracked ? "✓ Tracked" : "+ Track job"}
        </Button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
        >
          View on Remotive ↗
        </a>
      </div>
    </article>
  );
}
