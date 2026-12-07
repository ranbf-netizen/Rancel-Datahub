import { ImageResponse } from "next/og";

// The picture shown when someone shares a RanCel DataHub link on WhatsApp,
// Facebook or X. Drawn by the site itself, so no design file is needed.
export const alt = "RanCel DataHub: data bundles, results checkers and more";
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
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #0B1B3F 0%, #1D4ED8 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -1 }}>
          <span>RanCel</span><span style={{ color: "#93C5FD", marginLeft: 20 }}>DataHub</span>
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 40, opacity: 0.92, maxWidth: 950, lineHeight: 1.3 }}>
          Cheap MTN, Telecel and AirtelTigo data, results checker PINs and digital products. Instant delivery.
        </div>
        <div style={{ display: "flex", marginTop: 48, gap: 14 }}>
          <div style={{ width: 70, height: 12, borderRadius: 6, background: "#CE1126" }} />
          <div style={{ width: 70, height: 12, borderRadius: 6, background: "#FCD116" }} />
          <div style={{ width: 70, height: 12, borderRadius: 6, background: "#006B3F" }} />
        </div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 30, opacity: 0.8 }}>www.ranceldatahub.shop</div>
      </div>
    ),
    size
  );
}
