import { BusFront, CarFront } from 'lucide-react';

const vehicleLabels = {
  BUS: { label: 'Bus', detail: '₹249 / student', Icon: BusFront },
  CAR: { label: 'Car', detail: '₹1,499 / squad', Icon: CarFront },
};

export default function TransportModeBanner({
  mode = 'BUS',
  onModeChange,
  isLoading = false,
}) {
  const selected = vehicleLabels[mode] || vehicleLabels.BUS;

  function chooseMode(nextMode) {
    if (nextMode !== mode) onModeChange(nextMode);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="College squad transport selector">
      <style>{`
        @keyframes booking-road {
          0% { transform: translateX(-8px); }
          100% { transform: translateX(8px); }
        }
        @keyframes booking-vehicle {
          0%, 100% { transform: translateX(-34px) translateY(0) perspective(240px) rotateX(4deg); }
          50% { transform: translateX(34px) translateY(-3px) perspective(240px) rotateX(4deg); }
        }
        @keyframes booking-wheel {
          100% { transform: rotate(360deg); }
        }
        @keyframes booking-switch {
          0% { opacity: .45; filter: blur(2px); }
          100% { opacity: 1; filter: blur(0); }
        }
        .booking-road-lines { animation: booking-road .7s linear infinite alternate; }
        .booking-vehicle { animation: booking-vehicle 2.8s ease-in-out infinite; transform-origin: center bottom; }
        .booking-wheel { transform-box: fill-box; transform-origin: center; animation: booking-wheel .55s linear infinite; }
        .booking-switching { animation: booking-switch .35s ease-out; }
      `}</style>

      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">Squad transport</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">Choose your ride</h2>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1" role="radiogroup" aria-label="Transport mode">
          {Object.entries(vehicleLabels).map(([value, meta]) => {
            const Icon = meta.Icon;
            const active = mode === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => chooseMode(value)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-all sm:flex-none ${
                  active
                    ? 'bg-white text-[#4F46E5] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon size={17} />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`relative h-28 overflow-hidden bg-[#EEF2FF] sm:h-32 ${isLoading ? 'booking-switching' : ''}`}>
        <div className="absolute left-5 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
          {isLoading ? 'Preparing your squad ride...' : `${selected.label} · ${selected.detail}`}
        </div>
        <svg
          viewBox="0 0 700 150"
          role="img"
          aria-label={`${selected.label} driving along a scenic route`}
          className="absolute bottom-0 h-full w-full"
          preserveAspectRatio="xMidYMax meet"
        >
          <defs>
            <linearGradient id="bookingSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EEF2FF" />
              <stop offset="100%" stopColor="#C7D2FE" />
            </linearGradient>
            <linearGradient id="bookingBus" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
            <linearGradient id="bookingCar" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
            <filter id="bookingShadow" x="-30%" y="-30%" width="160%" height="180%">
              <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#1E1B4B" floodOpacity=".22" />
            </filter>
          </defs>
          <rect width="700" height="150" fill="url(#bookingSky)" />
          <path d="M0 104 Q90 68 180 105 T360 104 T540 104 T700 104 V150 H0Z" fill="#A7F3D0" opacity=".72" />
          <path d="M0 117 Q160 92 310 118 T700 112 V150 H0Z" fill="#4ADE80" opacity=".35" />
          <g className="booking-road-lines" opacity=".9">
            <rect x="-10" y="128" width="720" height="22" rx="11" fill="#334155" />
            <rect x="-20" y="137" width="740" height="3" fill="#F8FAFC" opacity=".55" />
            <rect x="10" y="137" width="55" height="3" rx="2" fill="#F59E0B" />
            <rect x="125" y="137" width="55" height="3" rx="2" fill="#F59E0B" />
            <rect x="240" y="137" width="55" height="3" rx="2" fill="#F59E0B" />
            <rect x="355" y="137" width="55" height="3" rx="2" fill="#F59E0B" />
            <rect x="470" y="137" width="55" height="3" rx="2" fill="#F59E0B" />
            <rect x="585" y="137" width="55" height="3" rx="2" fill="#F59E0B" />
          </g>
          <g className="booking-vehicle" filter="url(#bookingShadow)">
            {mode === 'BUS' ? (
              <g transform="translate(286 64)">
                <rect x="0" y="8" width="128" height="58" rx="12" fill="url(#bookingBus)" />
                <rect x="10" y="17" width="108" height="26" rx="5" fill="#DBEAFE" />
                <rect x="18" y="21" width="23" height="18" rx="3" fill="#312E81" />
                <rect x="47" y="21" width="23" height="18" rx="3" fill="#312E81" />
                <rect x="76" y="21" width="23" height="18" rx="3" fill="#312E81" />
                <rect x="105" y="21" width="7" height="18" rx="2" fill="#312E81" />
                <rect x="8" y="48" width="112" height="7" rx="3.5" fill="#312E81" opacity=".65" />
                <circle cx="25" cy="67" r="11" fill="#111827" />
                <circle className="booking-wheel" cx="25" cy="67" r="5" fill="#F8FAFC" />
                <circle cx="103" cy="67" r="11" fill="#111827" />
                <circle className="booking-wheel" cx="103" cy="67" r="5" fill="#F8FAFC" />
                <rect x="116" y="29" width="8" height="20" rx="4" fill="#F97316" />
              </g>
            ) : (
              <g transform="translate(290 72)">
                <path d="M16 24 L34 7 Q42 2 54 2 H92 Q102 3 110 15 L125 24 Q136 28 136 39 V58 H8 V39 Q8 28 16 24Z" fill="url(#bookingCar)" />
                <path d="M38 19 L50 8 H79 L92 19Z" fill="#DBEAFE" />
                <path d="M82 19 L92 19 L104 25 H82Z" fill="#312E81" opacity=".55" />
                <rect x="12" y="46" width="118" height="8" rx="4" fill="#C2410C" />
                <circle cx="34" cy="59" r="12" fill="#111827" />
                <circle className="booking-wheel" cx="34" cy="59" r="5" fill="#F8FAFC" />
                <circle cx="112" cy="59" r="12" fill="#111827" />
                <circle className="booking-wheel" cx="112" cy="59" r="5" fill="#F8FAFC" />
                <rect x="124" y="31" width="9" height="12" rx="4" fill="#FDE68A" />
              </g>
            )}
          </g>
        </svg>
      </div>
    </section>
  );
}
