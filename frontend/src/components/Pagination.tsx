import { btnSecondary } from "./ui";

interface Props {
  skip: number;
  limit: number;
  total: number;
  onChange: (skip: number) => void;
}

export function Pagination({ skip, limit, total, onChange }: Props) {
  if (total <= limit) return null;
  const page = Math.floor(skip / limit) + 1;
  const pages = Math.ceil(total / limit);
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <p className="text-sm text-slate-500">
        Showing {skip + 1}–{Math.min(skip + limit, total)} of {total}
      </p>
      <div className="flex items-center gap-2">
        <button className={btnSecondary} disabled={page <= 1} onClick={() => onChange(skip - limit)}>
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {pages}
        </span>
        <button className={btnSecondary} disabled={page >= pages} onClick={() => onChange(skip + limit)}>
          Next
        </button>
      </div>
    </nav>
  );
}
