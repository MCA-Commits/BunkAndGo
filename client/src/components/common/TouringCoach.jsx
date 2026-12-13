function Wheel({ x }) {
  return (
    <g transform={`translate(${x} 212)`}>
      <circle r="35" fill="#090e20" />
      <circle r="30" fill="url(#tire)" stroke="#30384b" strokeWidth="2" />
      <circle r="21" fill="url(#chrome)" stroke="#05091c" strokeWidth="2" />
      <g className="booking-wheel">
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 36})`}>
            <path d="M-3 -16 Q0 -19 3 -16 L2 -11 H-2Z" fill="#1e293b" />
            <circle cy="-8" r="1.25" fill="#334155" />
          </g>
        ))}
      </g>
      <circle r="6" fill="url(#chrome)" stroke="#475569" />
    </g>
  );
}

export default function TouringCoach() {
  return (
    <g>
      <defs>
        <linearGradient id="coachPaint" x2="0" y2="1">
          <stop stopColor="#c7d2fe" />
          <stop offset=".16" stopColor="#6366f1" />
          <stop offset=".58" stopColor="#4f46e5" />
          <stop offset=".78" stopColor="#3730a3" />
          <stop offset="1" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id="coachGlass" x2=".14" y2="1">
          <stop stopColor="#1e293b" />
          <stop offset=".38" stopColor="#5b9bd5" />
          <stop offset=".58" stopColor="#bae6fd" />
          <stop offset=".68" stopColor="#38bdf8" stopOpacity=".55" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="cabinGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity=".72" />
          <stop offset="55%" stopColor="#fde047" stopOpacity=".24" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="chrome" x2=".25" y2="1">
          <stop stopColor="white" />
          <stop offset=".46" stopColor="#cbd5e1" />
          <stop offset=".52" stopColor="#64748b" />
          <stop offset="1" stopColor="#f1f5f9" />
        </linearGradient>
        <radialGradient id="tire">
          <stop offset=".7" stopColor="#0b1021" />
          <stop offset=".88" stopColor="#333b50" />
          <stop offset="1" stopColor="#111827" />
        </radialGradient>
        <radialGradient id="lamp">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#fef9c3" stopOpacity=".95" />
          <stop offset="70%" stopColor="#67e8f9" stopOpacity=".45" />
          <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="headlightBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity=".82" />
          <stop offset="35%" stopColor="#bae6fd" stopOpacity=".42" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="roadLightPool">
          <stop offset="0%" stopColor="#fef08a" stopOpacity=".55" />
          <stop offset="55%" stopColor="#7dd3fc" stopOpacity=".22" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tailGlow">
          <stop offset="0%" stopColor="#fda4af" stopOpacity=".95" />
          <stop offset="45%" stopColor="#fb3858" stopOpacity=".55" />
          <stop offset="100%" stopColor="#fb3858" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="amberGlow">
          <stop offset="0%" stopColor="#fef08a" stopOpacity=".95" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity=".5" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <clipPath id="coachWindows">
          <rect x="43" y="64" width="395" height="67" rx="10" />
        </clipPath>
      </defs>

      {/* Road shadow & headlight/chassis road glow */}
      <ellipse cx="299" cy="243" rx="265" ry="11" fill="#020617" opacity=".38" />
      <ellipse cx="300" cy="240" rx="215" ry="9" fill="#6366f1" opacity=".24" />
      <ellipse className="coach-beam" cx="632" cy="236" rx="115" ry="16" fill="url(#roadLightPool)" />

      <rect x="66" y="190" width="463" height="34" rx="16" fill="#080d21" />
      <ellipse cx="515" cy="210" rx="22" ry="31" fill="#101427" />
      <Wheel x={128} />
      <Wheel x={403} />

      <g className="coach-body">
        <path d="M87 44 L106 27 Q111 23 125 23 H295 Q311 23 333 44Z" fill="url(#chrome)" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M${122 + i * 9} 30 l-3 8`} stroke="#475569" strokeWidth="4" />
        ))}
        <path d="M32 204 V68 Q32 39 65 39 H474 Q534 39 546 75 L569 150 V195 Q569 215 547 217 L440 218 A37 37 0 0 0 366 218 H165 A37 37 0 0 0 91 218 H47 Q32 217 32 204Z" fill="url(#coachPaint)" stroke="#1e1b4b" strokeWidth="2" />
        <path d="M37 56 Q42 39 67 39 H474 Q520 39 535 57 Q502 49 455 51 H59Z" fill="url(#chrome)" />

        {/* Roof clearance marker lights */}
        {[494, 512, 528].map((cx, idx) => (
          <g key={cx} transform={`translate(${cx} ${44 + idx * 3})`}>
            <circle r="7" fill="url(#amberGlow)" className="coach-marker" />
            <circle r="2.6" fill="#fef08a" />
          </g>
        ))}

        <rect x="38" y="57" width="420" height="81" rx="15" fill="#090e25" />
        <g clipPath="url(#coachWindows)">
          <rect x="43" y="64" width="395" height="67" fill="url(#coachGlass)" />
          {/* Warm cabin interior light illuminating student passengers */}
          <rect x="43" y="64" width="395" height="58" fill="url(#cabinGlow)" />
          {[76, 142, 208, 274, 340, 406].map((x) => (
            <ellipse key={`lamp-${x}`} cx={x} cy="66" rx="22" ry="6" fill="#fef9c3" opacity=".65" />
          ))}
          <path d="M40 116 L95 90 125 108 170 93 212 117 285 85 340 111 380 98 448 114 V136 H40Z" fill="#132848" opacity=".45" />
          {[76, 142, 208, 274, 340, 406].map((x, i) => (
            <g key={x} transform={`translate(${x} 111)`}>
              <rect x="-24" y="-5" width="22" height="28" rx="7" fill="#111632" />
              <g className="coach-dancer">
                {[-1, 1].map(side => (
                  <g key={side} transform={`scale(${side} 1) translate(10 10)`}>
                    <g className="coach-arm">
                      <path d="M0 0 L10 -12" stroke={['#fb923c','#818cf8','#14b8a6'][i % 3]} strokeWidth="9" strokeLinecap="round" />
                      <g transform="translate(10 -12)">
                        <g className="coach-clap" stroke={i % 2 ? '#c78057' : '#f7b889'} strokeLinecap="round">
                          <path d="M0 0 L-2 -22" strokeWidth="6" />
                          <path d="M-2 -21 L-2 -26" strokeWidth="8" />
                          <path d="M-3 -21 L-7 -25" strokeWidth="3" />
                        </g>
                      </g>
                    </g>
                  </g>
                ))}
                <path d="M-16 32 V16 Q-15 3 1 5 Q16 5 16 16 V32Z" fill={['#fb923c','#818cf8','#14b8a6'][i % 3]} />
                <circle r="10" cy="-3" fill={i % 2 ? '#c78057' : '#f7b889'} />
                <path d="M-10 1 Q-15 -13 -3 -15 Q10 -17 12 -8 L0 -8 -4 -2 -5 3Z" fill="#15162d" />
                <path d="M-2 -4 q2 -3 4 0 M5 -4 q2 -3 4 0" stroke="#251832" strokeWidth="1.5" fill="none" />
                <path d="M-2 0 H7 Q3 7 -2 0" fill="white" />
              </g>
            </g>
          ))}
          <g fill="white" opacity=".24">
            <path d="M96 62 H165 L114 134 H45Z M174 62 H184 L133 134 H123Z M337 62 H377 L326 134 H286Z" />
          </g>
          {[109,175,241,307,373].map(x => <path key={x} d={`M${x} 60v75`} stroke="#101530" strokeWidth="7" />)}
        </g>

        <path d="M33 142 Q104 147 177 180 T444 151 V170 Q278 224 165 190 T33 168Z" fill="#ff812c" />
        <path d="M33 143 Q104 147 177 180 T444 151" fill="none" stroke="#fff7ed" strokeWidth="5" />
        <text x="264" y="169" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="900" fontStyle="italic" fontSize="28" letterSpacing="1" fill="white">BUNK &amp; GO</text>

        {/* Side amber LED marker lights */}
        {[92, 185, 345, 422].map((x, idx) => (
          <g key={x} transform={`translate(${x} ${188 - idx * 4})`}>
            <circle r="7" fill="url(#amberGlow)" className="coach-marker" />
            <rect x="-4" y="-2" width="8" height="4" rx="2" fill="#fde047" />
          </g>
        ))}

        <path d="M171 214 V193 H361 V214 M234 193 V215 M298 193 V215" fill="none" stroke="#12164c" />
        {[202,266,330].map(x => <rect key={x} x={x - 6} y="196" width="12" height="3" rx="1.5" fill="url(#chrome)" />)}
        {[180,186,192,198].map(y => <path key={y} d={`M44 ${y}h39`} stroke="#121739" strokeWidth="3" />)}

        {/* Glowing rear tail light */}
        <ellipse cx="33" cy="166" rx="22" ry="26" fill="url(#tailGlow)" className="coach-marker" />
        <rect x="31" y="151" width="8" height="30" rx="4" fill="#fb3858" stroke="#fda4af" strokeWidth="1.5" />

        <rect x="441" y="59" width="47" height="154" rx="8" fill="#10152c" stroke="#8da5dc" />
        {[446,466].map(x => <rect key={x} x={x} y="66" width="17" height="127" rx="5" fill="url(#coachGlass)" />)}
        <path d="M446 206 H482" stroke="url(#chrome)" strokeWidth="4" />
        <path d="M488 52 Q537 52 545 77 L568 148 Q572 163 557 166 L496 161Z" fill="#0a1027" />
        <path d="M496 76 Q523 74 541 81 L563 148 Q564 157 552 157 L501 153Z" fill="url(#coachGlass)" />
        <path d="M499 77 L521 78 501 138Z M528 79 L535 80 505 154 H499Z" fill="white" opacity=".26" />
        <path d="M505 152 l21 -17 M533 154 l19 -13" stroke="#0f172a" strokeWidth="3" />
        <path d="M492 65 Q468 64 472 93" fill="none" stroke="#131937" strokeWidth="6" />
        <rect x="464" y="83" width="15" height="27" rx="7" fill="url(#chrome)" stroke="#10152c" strokeWidth="2" />
        <path d="M491 165 Q526 180 569 166 V195 Q535 214 491 195Z" fill="#171750" />

        {/* Forward headlight beams */}
        <g className="coach-beam" style={{ mixBlendMode: 'screen' }}>
          <polygon points="518,176 740,148 740,242 518,191" fill="url(#headlightBeam)" />
          <polygon points="564,177 765,152 765,244 564,191" fill="url(#headlightBeam)" />
        </g>

        {/* Bright LED headlamps & amber indicators */}
        <path d="M495 174 l25 8 4 8 -25 -5Z M566 175 l-12 6 -3 8 14 -5Z" fill="#ffffff" stroke="#a5f3fc" strokeWidth="2.5" />
        <ellipse cx="509" cy="181" rx="34" ry="18" fill="url(#lamp)" />
        <ellipse cx="561" cy="182" rx="28" ry="16" fill="url(#lamp)" />
        <circle cx="496" cy="187" r="9" fill="url(#amberGlow)" className="coach-marker" />
        <circle cx="496" cy="187" r="3" fill="#fde047" />
        <path d="M495 198 Q531 214 565 199" stroke="#a5b4fc" strokeWidth="3" fill="none" />
        <rect x="523" y="200" width="24" height="8" rx="2" fill="#ffc34b" />
      </g>
    </g>
  );
}
