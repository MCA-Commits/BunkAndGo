import { useId } from 'react';

const COST_TIERS = [
  { id: 'budget', label: 'Budget', hint: '≤ ₹300', min: '0', max: '300' },
  { id: 'mid', label: 'Mid', hint: '₹301–₹800', min: '301', max: '800' },
  { id: 'premium', label: 'Premium', hint: '₹801+', min: '801', max: '' },
];

export default function CostFilter({ minCost, maxCost, onCostChange }) {
  const minInputId = useId();
  const maxInputId = useId();

  const hasCostFilter = minCost !== '' || maxCost !== '';

  function handleTierClick(tier) {
    const isAlreadyActive =
      String(minCost) === tier.min && String(maxCost) === tier.max;

    if (isAlreadyActive) {
      onCostChange({ minCost: '', maxCost: '' });
    } else {
      onCostChange({ minCost: tier.min, maxCost: tier.max });
    }
  }

  function sanitizeInput(rawValue) {
    if (rawValue === '') return '';
    const num = Math.max(0, Number(rawValue));
    return Number.isNaN(num) ? '' : String(num);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Budget tiers">
        {COST_TIERS.map((tier) => {
          const isActive =
            String(minCost) === tier.min && String(maxCost) === tier.max;

          return (
            <button
              key={tier.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleTierClick(tier)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{tier.label}</span>
              <span className={isActive ? 'text-slate-300' : 'text-slate-400'}>
                {tier.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <label htmlFor={minInputId} className="text-xs font-medium text-slate-500">
            Min ₹
          </label>
          <input
            id={minInputId}
            type="number"
            min="0"
            step="50"
            inputMode="numeric"
            placeholder="0"
            value={minCost}
            aria-label="Minimum cost per person in INR"
            onChange={(event) =>
              onCostChange({
                minCost: sanitizeInput(event.target.value),
                maxCost,
              })
            }
            className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <span className="text-xs text-slate-400" aria-hidden="true">
          –
        </span>

        <div className="flex items-center gap-1.5">
          <label htmlFor={maxInputId} className="text-xs font-medium text-slate-500">
            Max ₹
          </label>
          <input
            id={maxInputId}
            type="number"
            min="0"
            step="50"
            inputMode="numeric"
            placeholder="Any"
            value={maxCost}
            aria-label="Maximum cost per person in INR"
            onChange={(event) =>
              onCostChange({
                minCost,
                maxCost: sanitizeInput(event.target.value),
              })
            }
            className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {hasCostFilter && (
          <button
            type="button"
            onClick={() => onCostChange({ minCost: '', maxCost: '' })}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 focus:outline-none focus:underline"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
