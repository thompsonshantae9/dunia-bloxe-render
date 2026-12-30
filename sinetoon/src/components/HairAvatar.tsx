import { hairById } from "@/lib/hair";

/** Pratinjau 2D ringan untuk galeri 1000 rambut. */
export function HairAvatar({ id, skin = "#eabb8f", top = "#475569" }: { id: number; skin?: string; top?: string }) {
  const { style: s, color: c } = hairById(id);
  const side = s.side ?? 0;
  const back = s.back ?? 0;
  const st = { stroke: "#140b09", strokeWidth: 1.6, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 110" className="h-full w-full" aria-hidden>
      {back > 0 && !s.hijab && <rect x={22} y={35} width={56} height={25 + back * 28} rx={20} fill={c} {...st} />}
      {s.hijab && <path d={`M50 8C24 8 17 32 19 58L12 ${96 + back * 6}H88L81 58C83 32 76 8 50 8Z`} fill={c} {...st} />}
      {(s.tail === "back" || s.tail === "high") && <ellipse cx={80} cy={s.tail === "high" ? 30 : 56} rx={9} ry={24} transform={`rotate(-20 80 ${s.tail === "high" ? 30 : 56})`} fill={c} {...st} />}
      {s.tail === "twin" && [12, 88].map((x) => <ellipse key={x} cx={x} cy={62} rx={9} ry={22} fill={c} {...st} />)}
      {s.tail === "side" && <ellipse cx={81} cy={72} rx={10} ry={24} fill={c} {...st} />}
      {s.afro && <circle cx={50} cy={40} r={39} fill={c} {...st} strokeDasharray="7 2" />}
      <path d="M18 110Q20 82 50 82T82 110Z" fill={s.hijab ? c : top} {...st} />
      <ellipse cx={50} cy={52} rx={28} ry={30} fill={skin} {...st} />
      {[39, 61].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={55} rx={6} ry={7} fill="#fff" {...st} />
          <circle cx={x} cy={56} r={3.4} fill="#120a08" />
        </g>
      ))}
      <path d="M43 70Q50 76 57 70" fill="none" {...st} />
      {(s.cap ?? 1) > 0 && <path d="M21 48C18 8 82 8 79 48C70 33 62 30 50 30S30 33 21 48Z" fill={c} opacity={(s.cap ?? 1) < 0.5 ? 0.55 : 1} {...st} />}
      {s.hijab && <ellipse cx={50} cy={53} rx={29} ry={31} fill="none" stroke={c} strokeWidth={6} />}
      {side > 0 && [18, 71].map((x) => <rect key={x} x={x} y={36} width={11} height={18 + side * 36} rx={6} fill={c} {...st} />)}
      {s.fringe === "flat" && <path d="M23 45Q24 22 50 22T77 45L68 40L59 44L50 40L41 44L32 40Z" fill={c} {...st} />}
      {s.fringe === "side" && <path d="M22 48Q22 20 55 21Q74 24 78 40Q55 30 22 48Z" fill={c} {...st} />}
      {s.fringe === "swoop" && <path d="M21 52Q20 14 60 19Q84 26 79 47Q66 25 50 38T21 52Z" fill={c} {...st} />}
      {s.fringe === "curtain" && <path d="M22 54Q22 20 50 23Q78 20 78 54Q68 34 50 27Q32 34 22 54Z" fill={c} {...st} />}
      {s.fringe === "spiky" && <path d="M22 46L27 22H73L78 46L69 37L64 47L56 36L49 46L43 36L34 46L31 37Z" fill={c} {...st} />}
      {s.top === "spike" && <path d="M24 32L18 12L35 21L39 1L50 18L63 2L65 21L84 11L76 33Z" fill={c} {...st} />}
      {s.top === "quiff" && <path d="M28 30Q26 2 60 6Q82 10 72 28Q50 16 28 30Z" fill={c} {...st} />}
      {s.top === "mohawk" && <path d="M42 30L40 14L46 17L50 1L54 17L60 14L58 30Z" fill={c} {...st} />}
      {s.top === "flattop" && <path d="M28 30L27 10H73L72 30Q50 20 28 30Z" fill={c} {...st} />}
      {s.top === "messy" && <path d="M30 27L28 11L41 19L49 6L55 19L70 10L68 27Z" fill={c} {...st} />}
      {s.bun === 1 && <circle cx={50} cy={13} r={12} fill={c} {...st} />}
      {s.bun === 2 && [26, 74].map((x) => <circle key={x} cx={x} cy={18} r={11} fill={c} {...st} />)}
      {s.tail === "braid" && [0, 1, 2, 3].map((i) => <circle key={i} cx={81 + (i % 2) * 3} cy={56 + i * 12} r={7 - i * 0.6} fill={c} {...st} />)}
      {s.tail === "twinbraid" && [18, 82].flatMap((x) => [0, 1, 2, 3].map((i) => <circle key={`${x}-${i}`} cx={x} cy={58 + i * 12} r={7 - i * 0.6} fill={c} {...st} />))}
      {s.curl && !s.afro && [[25, 34], [31, 22], [43, 16], [57, 16], [69, 22], [75, 34], [22, 47], [78, 47]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={c} {...st} />)}
    </svg>
  );
}
