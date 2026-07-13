"use client";

/**
 * AuroraBackground — a clean, slow-drifting gradient mesh in Compass's teal/gold
 * palette. Fixed behind everything, very subtle (calm-finance, not a lightshow).
 * Pure CSS, no images, no deps. This is the "sleek background" for the tool.
 */
export default function AuroraBackground() {
  return (
    <>
      <style>{`
        @keyframes aurora-drift-1 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(4%, 3%) scale(1.08); }
        }
        @keyframes aurora-drift-2 {
          0%,100% { transform: translate(0,0) scale(1.05); }
          50% { transform: translate(-5%, -3%) scale(1); }
        }
        @keyframes aurora-drift-3 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(3%, -4%) scale(1.1); }
        }
      `}</style>
      <div className="fixed inset-0 -z-10 overflow-hidden bg-paper" aria-hidden>
        <div
          className="absolute -top-1/4 right-[-10%] w-[60vw] h-[60vw] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, hsl(190 55% 30% / 0.16), transparent 70%)",
            animation: "aurora-drift-1 22s ease-in-out infinite",
          }}
        />
        <div
          className="absolute top-[10%] left-[-15%] w-[55vw] h-[55vw] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, hsl(42 88% 52% / 0.13), transparent 70%)",
            animation: "aurora-drift-2 26s ease-in-out infinite",
          }}
        />
        <div
          className="absolute bottom-[-20%] left-[30%] w-[50vw] h-[50vw] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, hsl(215 45% 24% / 0.10), transparent 70%)",
            animation: "aurora-drift-3 30s ease-in-out infinite",
          }}
        />
        {/* fine grain to keep gradients from banding */}
        <div
          className="absolute inset-0 opacity-[0.22] mix-blend-multiply"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.05'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>
    </>
  );
}
