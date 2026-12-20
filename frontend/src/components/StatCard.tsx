interface Props {
  label: string;
  value: number;
  tone: "brand" | "emerald" | "amber" | "rose";
}

const dots = {
  brand: "bg-brand-600",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

export function StatCard({ label, value, tone }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className={`mb-3 size-2.5 rounded-full ${dots[tone]}`} />
      <p className="text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
