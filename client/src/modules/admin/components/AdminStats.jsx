export default function AdminStats({ summary }) {
  const cards = [
    {
      label: 'Total Places',
      value: summary.total ?? 0,
      accent: 'text-slate-900',
      pill: 'bg-slate-100 text-slate-700',
      note: 'Across all destinations',
    },
    {
      label: 'Active in Explorer',
      value: summary.available ?? 0,
      accent: 'text-emerald-700',
      pill: 'bg-emerald-50 text-emerald-700',
      note: 'Visible to students',
    },
    {
      label: 'Paused / Hidden',
      value: summary.unavailable ?? 0,
      accent: 'text-amber-700',
      pill: 'bg-amber-50 text-amber-700',
      note: 'Temporarily unavailable',
    },
    {
      label: 'Cities Covered',
      value: summary.citiesCount ?? 0,
      accent: 'text-indigo-700',
      pill: 'bg-indigo-50 text-indigo-700',
      note: 'Student getaway hubs',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">{card.label}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${card.pill}`}>
              Live
            </span>
          </div>
          <p className={`mt-2 text-2xl font-extrabold tracking-tight ${card.accent}`}>
            {card.value}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">{card.note}</p>
        </div>
      ))}
    </div>
  );
}
