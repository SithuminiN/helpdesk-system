export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-12 max-w-sm rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="mb-4 text-lg font-bold text-slate-900">{title}</h1>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500";
export const btnCls =
  "w-full rounded bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50";