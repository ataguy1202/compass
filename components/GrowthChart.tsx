"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { Projection } from "@/lib/types";
import { fmtMoney } from "@/lib/utils";

/**
 * Pure-SVG stacked area chart: contributions (what you put in) vs growth
 * (money you never worked for). Animates as inputs change — this is the hook.
 */
export function GrowthChart({ projection }: { projection: Projection }) {
  const { points, finalBalance } = projection;

  const geo = useMemo(() => {
    const W = 640;
    const H = 260;
    const padL = 12;
    const padR = 12;
    const padT = 14;
    const padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const maxBal = Math.max(finalBalance, 1);
    const minAge = points[0].age;
    const maxAge = points[points.length - 1].age;
    const ageSpan = Math.max(1, maxAge - minAge);

    const x = (age: number) => padL + ((age - minAge) / ageSpan) * innerW;
    const y = (v: number) => padT + innerH - (v / maxBal) * innerH;

    // Total balance line (top of area) + contributed line (divider).
    const balPath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.age)} ${y(p.balance)}`).join(" ");
    const contribPath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${x(p.age)} ${y(p.contributed)}`)
      .join(" ");

    const balArea =
      `M ${x(minAge)} ${y(0)} ` +
      points.map((p) => `L ${x(p.age)} ${y(p.balance)}`).join(" ") +
      ` L ${x(maxAge)} ${y(0)} Z`;
    const contribArea =
      `M ${x(minAge)} ${y(0)} ` +
      points.map((p) => `L ${x(p.age)} ${y(p.contributed)}`).join(" ") +
      ` L ${x(maxAge)} ${y(0)} Z`;

    return { W, H, x, y, balPath, contribPath, balArea, contribArea, minAge, maxAge, padB };
  }, [points, finalBalance]);

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${geo.W} ${geo.H}`} className="w-full h-auto" preserveAspectRatio="none">
        {/* growth area (gold) */}
        <motion.path
          d={geo.balArea}
          fill="hsl(var(--gold) / 0.20)"
          initial={false}
          animate={{ d: geo.balArea }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        {/* contributed area (teal) sits on top, so gold shows as the gap = growth */}
        <motion.path
          d={geo.contribArea}
          fill="hsl(var(--teal) / 0.28)"
          initial={false}
          animate={{ d: geo.contribArea }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        <motion.path
          d={geo.balPath}
          fill="none"
          stroke="hsl(var(--gold-deep))"
          strokeWidth="2.5"
          initial={false}
          animate={{ d: geo.balPath }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        <motion.path
          d={geo.contribPath}
          fill="none"
          stroke="hsl(var(--teal))"
          strokeWidth="2"
          strokeDasharray="4 3"
          initial={false}
          animate={{ d: geo.contribPath }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        {/* axis labels */}
        <text x={geo.x(geo.minAge)} y={geo.H - 6} fontSize="11" fill="hsl(var(--ink-dim))">
          age {Math.round(geo.minAge)}
        </text>
        <text
          x={geo.x(geo.maxAge)}
          y={geo.H - 6}
          fontSize="11"
          fill="hsl(var(--ink-dim))"
          textAnchor="end"
        >
          age {Math.round(geo.maxAge)}
        </text>
      </svg>

      <div className="flex flex-wrap gap-5 mt-3 text-sm">
        <Legend color="hsl(var(--teal))" label="What you put in" value={fmtMoney(projection.totalContributed)} />
        <Legend color="hsl(var(--gold))" label="Growth (never worked for)" value={fmtMoney(projection.totalGrowth)} />
      </div>
    </div>
  );
}

function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-3 h-3 rounded-sm" style={{ background: color }} />
      <span className="text-ink-muted">{label}</span>
      <span className="num font-semibold text-ink">{value}</span>
    </div>
  );
}
