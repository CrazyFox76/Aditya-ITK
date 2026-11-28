import React from "react";
import { C } from "../theme";

/**
 * Pointer cursor. Lives inside the camera layer so it scales with the camera.
 * `press` 0..1 squashes the pointer and shows a click ring.
 */
export const Cursor: React.FC<{
  x: number;
  y: number;
  press?: number; // 0..1 current press amount
  ring?: number; // 0..1 click ring progress (0 = none)
  size?: number;
  visible?: boolean;
}> = ({ x, y, press = 0, ring = 0, size = 64, visible = true }) => {
  if (!visible) return null;
  const s = 1 - 0.18 * press;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      {ring > 0 && ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: -(30 + 50 * ring),
            top: -(30 + 50 * ring),
            width: 2 * (30 + 50 * ring),
            height: 2 * (30 + 50 * ring),
            borderRadius: "50%",
            border: `${4 * (1 - ring)}px solid ${C.blue}`,
          }}
        />
      ) : null}
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        style={{
          position: "absolute",
          left: -4,
          top: -2,
          scale: String(s),
          transformOrigin: "4px 2px",
          overflow: "visible",
        }}
      >
        <path
          d="M5 2 L5 26 L11 20.5 L15 29.5 L19 27.8 L15.2 19 L23 19 Z"
          fill={C.ink}
          stroke={C.white}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/** A click happens at `at`: returns press/ring for a given frame. */
export const clickState = (frame: number, at: number) => {
  const d = frame - at;
  const press = d < -6 || d > 8 ? 0 : d < 0 ? (d + 6) / 6 : 1 - d / 8;
  const ring = d < 0 || d > 18 ? 0 : d / 18;
  return { press: Math.max(0, press), ring };
};
