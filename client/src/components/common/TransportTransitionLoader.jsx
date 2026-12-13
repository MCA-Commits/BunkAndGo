import TouringCoach from './TouringCoach';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const routeLabels = {
  '/': 'Cruising with the squad to Discover Spots...',
  '/planner': 'Mapping squad stops & splitting expenses...',
  '/booking': 'Pulling into Boarding Gate & QR Checkout...',
  '/admin': 'Entering Campus Fleet & Deal Control...',
  '/login': 'Cruising to Student Login...',
  '/signup': 'Cruising to Student Sign Up...',
};

export default function TransportTransitionLoader({ mode = 'BUS' }) {
  const location = useLocation();
  const firstRoute = useRef(true);
  const timerRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return undefined;
    }
    setExiting(false);
    setVisible(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setExiting(true), 530);
    return () => window.clearTimeout(timerRef.current);
  }, [location.pathname]);

  useEffect(() => {
    if (!exiting) return undefined;
    const exitTimer = window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, 220);
    return () => window.clearTimeout(exitTimer);
  }, [exiting]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  if (!visible) return null;

  const destination = routeLabels[location.pathname] || 'Cruising across Bunk & Go...';
  const scene = location.pathname === '/planner'
    ? 'planner'
    : location.pathname === '/booking'
    ? 'booking'
    : location.pathname === '/admin'
    ? 'admin'
    : 'explore';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={destination}
      className={`fixed inset-0 z-[100] overflow-hidden bg-[#EEF2FF]/95 backdrop-blur-md ${
        exiting ? 'booking-route-exit' : 'booking-route-enter'
      }`}
    >
      <style>{`
        .coach-frame { position:relative; z-index:3; }
        .coach-dancer { animation:coach-sway .56s ease-in-out infinite; }
        .coach-arm { animation:coach-lift .28s ease-in-out infinite; }
        .coach-clap { animation:coach-clap .28s ease-in-out infinite; }
        @keyframes coach-sway {
          0%,100% { transform:translate(-3px,0) rotate(-5deg); }
          25%,75% { transform:translateY(-6px); }
          50% { transform:translate(3px,0) rotate(5deg); }
        }
        @keyframes coach-lift { 50% { transform:rotate(-19deg); } }
        @keyframes coach-clap { 50% { transform:rotate(-12deg); } }
        .coach-body { animation:coach-suspension .48s ease-in-out infinite; }
        .coach-beam { animation:coach-beam-pulse 1.1s ease-in-out infinite; }
        .coach-marker { animation:coach-marker-blink .9s ease-in-out infinite; }
        @keyframes coach-suspension { 50% { transform:translateY(2px); } }
        @keyframes coach-beam-pulse { 0%,100% { opacity:.88; } 50% { opacity:1; } }
        @keyframes coach-marker-blink { 0%,100% { opacity:.7; } 50% { opacity:1; } }
        @media (max-height:560px) { .booking-gate { display:none; } }
        @media (prefers-reduced-motion:reduce) {
          .booking-route-enter *, .booking-route-exit * { animation:none !important; }
        }
        .booking-route-enter { animation: booking-route-enter 220ms cubic-bezier(.22,1,.36,1) both; }
        .booking-route-exit { animation: booking-route-exit 220ms cubic-bezier(.22,1,.36,1) both; }
        @keyframes booking-route-enter { from { opacity:0; } to { opacity:1; } }
        @keyframes booking-route-exit { from { opacity:1; } to { opacity:0; } }
        @keyframes booking-hills-far { to { transform:translateX(-28%); } }
        @keyframes booking-hills-near { to { transform:translateX(-18%); } }
        @keyframes booking-road { to { transform:translateX(-50%); } }
        @keyframes booking-wheel { to { transform:rotate(360deg); } }
        @keyframes booking-bounce { 0%,100% { transform:translateY(0) rotateX(4deg) rotateZ(-1deg); } 50% { transform:translateY(-5px) rotateX(4deg) rotateZ(1deg); } }
        @keyframes booking-puff { 0% { opacity:.55; transform:translate(0,0) scale(.55); } 100% { opacity:0; transform:translate(-38px,-18px) scale(1.5); } }
        @keyframes booking-wind { to { transform:translateX(-260px); opacity:0; } }
        @keyframes booking-progress { from { width:18%; } to { width:92%; } }
        @keyframes booking-head { 0%,100% { transform:translateY(0) rotate(-2deg); } 50% { transform:translateY(-3px) rotate(3deg); } }
        @keyframes booking-wave { 0%,100% { transform:rotate(-10deg); } 50% { transform:rotate(22deg); } }
        @keyframes booking-note { 0% { opacity:0; transform:translateY(12px) scale(.8); } 35% { opacity:1; } 100% { opacity:0; transform:translateY(-38px) scale(1.12); } }
        .booking-passenger { transform-box:fill-box; transform-origin:center; animation:booking-head .9s ease-in-out infinite; }
        .booking-wave { transform-box:fill-box; transform-origin:bottom center; animation:booking-wave .62s ease-in-out infinite; }
        .booking-note { animation:booking-note 1.25s ease-out infinite; }
        .booking-hills-far { animation:booking-hills-far 1.8s linear infinite; }
        .booking-hills-near { animation:booking-hills-near 1.35s linear infinite; }
        .booking-road-lines { animation:booking-road .48s linear infinite; }
        .booking-wheel { transform-box:fill-box; transform-origin:center; animation:booking-wheel .5s linear infinite; }
        .booking-vehicle { animation:booking-bounce .55s ease-in-out infinite; transform-origin:center bottom; }
        .booking-puff { animation:booking-puff 1s ease-out infinite; }
        .booking-wind { animation:booking-wind .8s linear infinite; }
        .booking-progress-pill { animation:booking-progress 610ms cubic-bezier(.22,1,.36,1) both; }
      `}</style>

      {scene === 'explore' && (
        <div className="absolute inset-x-0 top-[10%] flex justify-around px-[8%]" aria-hidden="true">
          {['OOTY', 'PONDY', 'KODAIKANAL'].map((place, index) => (
            <div key={place} className="rounded-xl border border-white/50 bg-slate-950/70 px-3 py-2 text-[10px] font-black text-white shadow-xl backdrop-blur-md" style={{ transform: `rotate(${index === 1 ? 2 : -2}deg) translateY(${index * 5}px)` }}>
              <span className="mr-1 text-orange-300">●</span>{place}
            </div>
          ))}
        </div>
      )}
      {scene === 'planner' && (
        <svg className="absolute inset-x-0 top-[18%] h-36 w-full opacity-80" viewBox="0 0 1200 180" aria-hidden="true">
          <path d="M40 145 C260 20 430 155 610 62 S950 110 1160 28" fill="none" stroke="#F97316" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 18" />
          {[120, 390, 650, 900].map((x, index) => (
            <g key={x} transform={`translate(${x} ${index % 2 ? 78 : 118})`}>
              <circle r="15" fill="#4F46E5" stroke="#FFF" strokeWidth="5" />
              <circle r="5" fill="#FFF" />
            </g>
          ))}
        </svg>
      )}
      {scene === 'booking' && (
        <div className="booking-gate absolute inset-x-0 top-[12%] flex justify-center" aria-hidden="true">
          <div className="relative h-24 w-[70%] max-w-xl rounded-t-[999px] border-x-[12px] border-t-[12px] border-indigo-300/70 bg-slate-950/60 shadow-[0_-10px_40px_rgba(79,70,229,.3)]">
            <div className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap rounded-full border border-orange-300/70 bg-orange-400/20 px-4 py-1 text-[10px] font-black tracking-widest text-white">BOARDING GATE</div>
          </div>
        </div>
      )}
      {scene === 'admin' && (
        <div className="absolute inset-x-[8%] top-[16%] z-[2] rounded-2xl border border-white/20 bg-slate-950/55 px-5 py-3 backdrop-blur-md" aria-hidden="true">
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((bay) => (
              <div key={bay} className="h-12 rounded-lg border border-indigo-300/30 bg-indigo-500/10">
                <div className="mt-2 h-1 w-1/2 rounded bg-orange-300/70" />
                <div className="mt-2 h-1 w-3/4 rounded bg-white/20" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 top-[20%] h-40 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 1400 220" className="booking-hills-far h-full w-[128%] max-w-none" preserveAspectRatio="none">
          <path d="M0 170 Q120 45 260 150 T520 150 T780 150 T1040 150 T1300 150 V220 H0Z" fill="#C7D2FE" />
          <path d="M0 185 Q170 95 320 180 T610 180 T900 180 T1190 180 T1400 180 V220 H0Z" fill="#A5B4FC" opacity=".7" />
        </svg>
      </div>
      <div className="absolute inset-x-0 top-[31%] h-36 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 1400 180" className="booking-hills-near h-full w-[118%] max-w-none" preserveAspectRatio="none">
          <path d="M0 130 Q180 62 360 130 T720 130 T1080 130 T1400 130 V180 H0Z" fill="#86EFAC" />
          {[70, 230, 390, 550, 710, 870, 1030, 1190, 1350].map((x) => (
            <g key={x} transform={`translate(${x} 72)`}>
              <rect x="-4" y="38" width="8" height="42" rx="4" fill="#166534" />
              <circle cx="0" cy="28" r="24" fill="#22C55E" />
              <circle cx="-14" cy="35" r="15" fill="#4ADE80" />
            </g>
          ))}
        </svg>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[38%] overflow-hidden bg-slate-800 perspective-[900px]" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-4 bg-white/20" />
        <div className="booking-road-lines absolute top-[62%] h-1.5 w-[200%] bg-[repeating-linear-gradient(90deg,#e2e8f0_0_5%,transparent_5%_10%)]" />
      </div>

      {[12, 30, 48, 66, 84].map((top, index) => (
        <div
          key={top}
          className="booking-wind absolute right-0 h-[2px] rounded-full bg-white/70"
          style={{ top: `${top}%`, width: `${35 + index * 18}px`, animationDelay: `${index * 0.12}s` }}
        />
      ))}

      <div className={mode === 'BUS' ? "absolute left-1/2 bottom-[30%] w-[min(98vw,760px,100vh)] -translate-x-1/2" : "absolute left-1/2 top-[48%] w-[min(86vw,620px)] -translate-x-1/2 -translate-y-1/2"}>
        <div
          className={mode === 'BUS' ? "coach-frame" : "booking-vehicle mx-auto"}
          style={mode === 'BUS' ? undefined : { perspective: '900px', transform: 'rotateX(4deg) rotateZ(-1deg)', filter: 'drop-shadow(0 24px 18px rgba(30,41,59,.28))' }}
        >
          <svg viewBox="0 0 600 260" role="img" aria-label={mode === 'BUS' ? '3D college tourist bus' : '3D squad SUV'} className="h-auto w-full">
            <defs>
              <linearGradient id="transitionCar" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FDBA74" />
                <stop offset="55%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#C2410C" />
              </linearGradient>
              <linearGradient id="transitionGlass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DDEBFF" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
            </defs>
            {mode === 'BUS' ? (
              <TouringCoach />
            ) : (
              <g>
                <path d="M70 168 L112 104 Q128 82 158 76 L354 76 Q390 78 420 112 L492 158 Q520 172 520 196 V208 H66V188Q66 176 70 168Z" fill="url(#transitionCar)" />
                <path d="M152 82 Q170 60 198 52 H326 Q350 54 370 82Z" fill="#C2410C" />
                <path d="M168 84 L198 58 H318 L352 84Z" fill="url(#transitionGlass)" />
                {[210, 300].map((x, index) => (
                  <g key={x} className="booking-passenger" style={{ animationDelay: `${index * 0.15}s` }} transform={`translate(${x} 74)`}>
                    <circle cx="0" cy="0" r="8" fill="#FDBA74" />
                    <path d="M-7 15 Q0 7 7 15 V24 H-7Z" fill={index ? '#4F46E5' : '#F97316'} />
                    <g className="booking-wave" transform="translate(7 10)">
                      <path d="M0 0 L10 -9" fill="none" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
                    </g>
                  </g>
                ))}
                <rect x="252" y="55" width="8" height="29" fill="#312E81" />
                <rect x="118" y="100" width="350" height="12" rx="6" fill="#FDBA74" opacity=".7" />
                <rect x="134" y="118" width="260" height="34" rx="12" fill="#312E81" opacity=".25" />
                <text x="292" y="143" textAnchor="middle" fill="#FFF" fontSize="18" fontWeight="900" letterSpacing="3">SQUAD RIDER</text>
                <rect x="184" y="48" width="150" height="10" rx="5" fill="#1E1B4B" />
                {[206, 242, 278, 314].map((x) => (
                  <rect key={x} x={x} y="38" width="22" height="14" rx="4" fill="#94A3B8" />
                ))}
                <circle cx="150" cy="207" r="48" fill="#0F172A" />
                <circle cx="445" cy="207" r="48" fill="#0F172A" />
                <circle className="booking-wheel" cx="150" cy="207" r="31" fill="#CBD5E1" />
                <circle cx="150" cy="207" r="11" fill="#F97316" />
                <circle className="booking-wheel" cx="445" cy="207" r="31" fill="#CBD5E1" />
                <circle cx="445" cy="207" r="11" fill="#F97316" />
                <rect x="500" y="154" width="22" height="28" rx="10" fill="#FEF08A" />
              </g>
            )}
          </svg>
        </div>

        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="booking-puff absolute bottom-9 left-[18%]"
            style={{ animationDelay: `${index * 0.28}s` }}
          >
            <span className="block h-4 w-4 rounded-full bg-slate-400/60" />
          </div>
        ))}

        {['♪', '✦', '♫'].map((symbol, index) => (
          <span
            key={symbol}
            className="booking-note absolute text-lg font-black text-white drop-shadow"
            style={{ left: `${58 + index * 7}%`, top: mode === 'BUS' ? '-6%' : '18%', animationDelay: `${index * 0.32}s` }}
          >
            {symbol}
          </span>
        ))}

        <div className={`${mode === 'BUS' ? 'absolute z-[4] top-full left-1/2 -translate-x-1/2' : 'mx-auto'} mt-2 w-[94%] max-w-md rounded-2xl border border-white/70 bg-white/90 p-2 shadow-xl`}>
          <div className="relative h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="booking-progress-pill h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#F97316]" />
          </div>
          <p className="mt-2 text-center text-sm font-black text-slate-800">{destination}</p>
        </div>
      </div>
    </div>
  );
}
