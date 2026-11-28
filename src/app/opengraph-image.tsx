import { ImageResponse } from "next/og";

export const alt = "CareerOS: your next career move, calculated from your evidence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0A0B0D", color: "#E8EAED", padding: 72, border: "1px solid #2A2F38" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 600 }}>
          <div style={{ width: 28, height: 28, background: "#E8A33D", borderRadius: 6 }} />
          CareerOS
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>Your next career move, calculated from your evidence.</div>
        <div style={{ display: "flex", fontSize: 26, color: "#98A0AD" }}>Skill levels, role gaps and one ranked next action. Every number shows its working.</div>
      </div>
    ),
    size,
  );
}
