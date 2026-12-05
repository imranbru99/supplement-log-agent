import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 8, height: 5, background: "#1f8a5b", borderRadius: 2, display: "flex" }} />
          <div style={{ width: 16, height: 16, background: "#1f8a5b", borderRadius: 5, marginTop: 2, display: "flex" }} />
        </div>
      </div>
    ),
    size,
  );
}
