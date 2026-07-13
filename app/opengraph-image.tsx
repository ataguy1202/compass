import { ImageResponse } from "next/og";

export const alt = "Compass · investing without the jargon";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#f6f3ec",
          backgroundImage:
            "radial-gradient(900px 520px at 86% -12%, rgba(30,120,130,0.14), transparent), radial-gradient(700px 460px at 4% 20%, rgba(240,180,30,0.13), transparent)",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: "#1d6f78", marginBottom: 20 }}>
          Free · plain English · no signup
        </div>
        <div style={{ fontSize: 90, fontWeight: 700, color: "#14232b", lineHeight: 1.02, letterSpacing: -2 }}>
          Investing, without
        </div>
        <div style={{ fontSize: 90, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, color: "#c9971a" }}>
          the jargon.
        </div>
        <div style={{ fontSize: 32, color: "#3a4d55", marginTop: 30, maxWidth: 940, lineHeight: 1.3 }}>
          Watch your money grow, and get the specific next move: capture your match, open a Roth IRA,
          stop overthinking which fund to buy. 🧭
        </div>
      </div>
    ),
    { ...size },
  );
}
