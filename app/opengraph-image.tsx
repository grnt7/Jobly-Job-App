import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "Jobly — Find and post jobs";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #0c0c0c 0%, #1a1f1d 50%, #0f1412 100%)",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 9999,
              background: "#2a9d6e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fafafa",
              fontSize: 36,
              fontWeight: 700,
            }}
          >
            J
          </div>
          <span
            style={{
              fontSize: 72,
              fontWeight: 600,
              color: "#fafafa",
              letterSpacing: "-0.04em",
            }}
          >
            Jobly
          </span>
        </div>
        <p
          style={{
            fontSize: 28,
            color: "rgba(250, 250, 250, 0.72)",
            margin: 0,
            maxWidth: 720,
            textAlign: "center",
            lineHeight: 1.35,
          }}
        >
          Find curated roles, apply with your profile, hire with your team
        </p>
      </div>
    ),
    { ...size },
  );
}
