import { ImageResponse } from "next/og";
import { ELEMENTS } from "@/data/elements";
import { CATEGORY_COLORS } from "@/lib/element-colors";
import { getGridPosition } from "@/lib/element-layout";
import { OG_IMAGE } from "@/lib/seo";

export const dynamic = "force-static";

const TILE = 50;
const GAP = 4;

/** The link preview picture, drawn once at build time. Latin text only: the built-in font has no Chinese. */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#141416", color: "#f4f4f5" }}>
        <div style={{ position: "absolute", left: 348, top: 48, display: "flex", fontSize: 60 }}>Periodic 3D</div>
        {ELEMENTS.map((element) => {
          const { row, column } = getGridPosition(element);
          const color = CATEGORY_COLORS[element.category];
          return (
            <div
              key={element.number}
              style={{
                position: "absolute",
                left: 116 + (column - 1) * (TILE + GAP),
                top: 48 + (row - 1) * (TILE + GAP),
                width: TILE,
                height: TILE,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                border: `2px solid ${color}`,
                background: `${color}30`,
              }}
            >
              {element.symbol}
            </div>
          );
        })}
      </div>
    ),
    { width: OG_IMAGE.width, height: OG_IMAGE.height },
  );
}
