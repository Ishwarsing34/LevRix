import { ImageResponse } from "next/og";

export const alt = "Levrix - Turn Market Volatility into Opportunity";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#FFFFFF",
          color: "#0A0A0A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 48 }}>
          <svg width="88" height="88" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#0A0A0A" />
            <path
              d="M7.5 22.5 L13 17 L17 20 L23.5 13.5"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M18 12.5 H24.5 V19"
              stroke="#FACC15"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -2 }}>levrix</div>
        </div>
        <div style={{ fontSize: 60, fontWeight: 600, letterSpacing: -2, textAlign: "center", lineHeight: 1.15 }}>
          Turn Market Volatility into Opportunity
        </div>
        <div style={{ fontSize: 28, color: "#525252", marginTop: 28, textAlign: "center" }}>
          Long or short BTC with up to 100x leverage, take-profit and stop-loss
        </div>
      </div>
    ),
    size
  );
}
