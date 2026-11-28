import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT_DISPLAY, FONT_UI } from "../theme";

/**
 * Placeholder design artworks drawn in SVG (viewBox 600x800, 3:4).
 * They fill any box with "slice" so tiles can change shape freely.
 * Swap these for real images later without touching the motion.
 */
export type ArtId =
  | "sketch"
  | "final"
  | "type"
  | "spread"
  | "coffee"
  | "kinetic"
  | "swiss"
  | "shapes"
  | "prompt"
  | "landscape"
  | PhotoId;

// Real photos supplied by the user (public/images).
export type PhotoId = "adminMemantau" | "fotoKardus" | "layoutEbook";
const PHOTOS: Record<PhotoId, { src: string; position: string }> = {
  adminMemantau: { src: "images/admin-memantau.jpg", position: "50% 40%" },
  fotoKardus: { src: "images/foto-kardus.jpg", position: "50% 35%" },
  layoutEbook: { src: "images/layout-ebook.jpg", position: "45% 50%" },
};

const D = { fontFamily: FONT_DISPLAY, fontWeight: 800 } as const;
const U = { fontFamily: FONT_UI, fontWeight: 500 } as const;

// Shared layout for the sketch/final pair: identical framing.
const PairLayout: React.FC<{ final: boolean }> = ({ final }) => {
  const bg = final ? "#FF6A3D" : "#E8E2D6";
  const stroke = final ? "none" : C.ink;
  const sw = 3;
  return (
    <>
      <rect width={600} height={800} fill={bg} />
      {/* sun / circle */}
      <circle
        cx={300}
        cy={330}
        r={170}
        fill={final ? "#FFD23F" : "none"}
        stroke={stroke}
        strokeWidth={sw}
        strokeDasharray={final ? undefined : "10 8"}
      />
      {/* bottle */}
      <rect
        x={250}
        y={190}
        width={100}
        height={300}
        rx={36}
        fill={final ? C.blue : "none"}
        stroke={stroke}
        strokeWidth={sw}
      />
      <rect
        x={276}
        y={150}
        width={48}
        height={50}
        rx={10}
        fill={final ? C.ink : "none"}
        stroke={stroke}
        strokeWidth={sw}
      />
      <rect
        x={262}
        y={300}
        width={76}
        height={90}
        rx={10}
        fill={final ? C.white : "none"}
        stroke={stroke}
        strokeWidth={sw}
      />
      {/* headline */}
      {final ? (
        <>
          <text x={300} y={600} textAnchor="middle" fontSize={78} fill={C.ink} style={D}>
            SEGAR
          </text>
          <text x={300} y={676} textAnchor="middle" fontSize={78} fill={C.white} style={D}>
            TIAP HARI
          </text>
          <text x={300} y={738} textAnchor="middle" fontSize={24} fill={C.ink} style={U}>
            Minuman dingin · mulai 8K
          </text>
        </>
      ) : (
        <>
          <path d="M150 585 q40 -18 80 0 t80 0 t80 0 t60 0" stroke={C.ink} strokeWidth={sw} fill="none" />
          <path d="M120 660 q45 -18 90 0 t90 0 t90 0 t90 0" stroke={C.ink} strokeWidth={sw} fill="none" />
          <line x1={220} y1={730} x2={380} y2={730} stroke={C.ink} strokeWidth={sw} />
          <line x1={250} y1={300} x2={350} y2={390} stroke={C.ink} strokeWidth={2} />
          <line x1={350} y1={300} x2={250} y2={390} stroke={C.ink} strokeWidth={2} />
          <text x={40} y={60} fontSize={22} fill={C.ink} style={U}>
            draft_01
          </text>
        </>
      )}
    </>
  );
};

const ART: Record<Exclude<ArtId, PhotoId>, React.ReactNode> = {
  sketch: <PairLayout final={false} />,
  final: <PairLayout final />,
  type: (
    <>
      <rect width={600} height={800} fill={C.ink} />
      <text x={-20} y={520} fontSize={480} fill={C.blue} style={D} letterSpacing={-30}>
        AI
      </text>
      <text x={40} y={90} fontSize={34} fill={C.white} style={D}>
        PROMPT/
      </text>
      <text x={40} y={130} fontSize={34} fill={C.white} style={D}>
        TIPOGRAFI
      </text>
      <rect x={40} y={690} width={520} height={6} fill={C.white} />
      <text x={40} y={750} fontSize={24} fill={C.white} style={U}>
        Seri eksperimen huruf · 2026
      </text>
    </>
  ),
  spread: (
    <>
      <rect width={600} height={800} fill="#E9E4DA" />
      <rect x={40} y={120} width={255} height={560} fill={C.white} />
      <rect x={305} y={120} width={255} height={560} fill={C.white} />
      <rect x={60} y={150} width={215} height={200} fill={C.blue} />
      <text x={60} y={400} fontSize={30} fill={C.ink} style={D}>
        Bab 2
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={60} y={430 + i * 30} width={i === 5 ? 120 : 215} height={10} rx={5} fill="#BDB6A8" />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
        <rect key={i} x={325} y={150 + i * 30} width={i % 4 === 3 ? 140 : 215} height={10} rx={5} fill="#BDB6A8" />
      ))}
      <circle cx={430} cy={580} r={60} fill="#FF6A3D" />
    </>
  ),
  coffee: (
    <>
      <rect width={600} height={800} fill="#2E1F17" />
      <circle cx={300} cy={330} r={210} fill="#C8743A" />
      <circle cx={300} cy={330} r={140} fill="#F1D3A8" />
      <circle cx={300} cy={330} r={70} fill="#2E1F17" />
      <text x={300} y={660} textAnchor="middle" fontSize={84} fill="#F1D3A8" style={D}>
        MUSIM
      </text>
      <text x={300} y={740} textAnchor="middle" fontSize={84} fill="#C8743A" style={D}>
        KOPI
      </text>
    </>
  ),
  kinetic: (
    <>
      <rect width={600} height={800} fill={C.blue} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <text
          key={i}
          x={i % 2 === 0 ? -40 : -160}
          y={150 + i * 120}
          fontSize={130}
          fill={i === 2 ? C.white : "none"}
          stroke={C.white}
          strokeWidth={2}
          style={D}
        >
          GERAK GERAK
        </text>
      ))}
    </>
  ),
  swiss: (
    <>
      <rect width={600} height={800} fill={C.white} />
      <rect x={0} y={0} width={600} height={380} fill="#E63B2E" />
      <circle cx={420} cy={380} r={150} fill={C.ink} />
      <text x={40} y={520} fontSize={110} fill={C.ink} style={D}>
        DESAIN
      </text>
      <text x={40} y={640} fontSize={110} fill="#E63B2E" style={D}>
        01
      </text>
      <text x={40} y={740} fontSize={22} fill={C.ink} style={U}>
        Grid · Ritme · Kontras
      </text>
    </>
  ),
  shapes: (
    <>
      <rect width={600} height={800} fill="#6D4BFF" />
      <circle cx={170} cy={220} r={130} fill="#FF8AD8" />
      <rect x={300} y={300} width={240} height={240} rx={40} fill="#FFD23F" />
      <path d="M60 760 L240 460 L420 760 Z" fill={C.ink} />
      <circle cx={470} cy={160} r={50} fill={C.white} />
    </>
  ),
  prompt: (
    <>
      <rect width={600} height={800} fill={C.ink} />
      <rect x={40} y={140} width={520} height={520} rx={36} fill="#232323" />
      <text x={80} y={210} fontSize={26} fill={C.blue} style={D}>
        PROMPT
      </text>
      {["Buat poster promo", "minuman. Gaya", "minimalis. Maks 6", "kata per judul."].map((t, i) => (
        <text key={t} x={80} y={290 + i * 70} fontSize={42} fill={C.white} style={U}>
          {t}
        </text>
      ))}
      <rect x={80} y={570} width={30} height={6} fill={C.blue} />
    </>
  ),
  landscape: (
    <>
      <rect width={600} height={800} fill="#BFE3FF" />
      <circle cx={420} cy={220} r={90} fill="#FF6A3D" />
      <path d="M0 560 L180 340 L330 520 L450 400 L600 560 V800 H0 Z" fill="#1E3A8A" />
      <path d="M0 640 Q150 560 300 640 T600 640 V800 H0 Z" fill={C.blue} />
      <path d="M0 720 Q150 660 300 720 T600 720 V800 H0 Z" fill={C.ink} />
    </>
  ),
};

export const Artwork: React.FC<{ id: ArtId; style?: React.CSSProperties }> = ({ id, style }) => {
  if (id in PHOTOS) {
    const p = PHOTOS[id as PhotoId];
    return (
      <Img
        src={staticFile(p.src)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.position, display: "block", ...style }}
      />
    );
  }
  return <SvgArt id={id as Exclude<ArtId, PhotoId>} style={style} />;
};

const SvgArt: React.FC<{ id: Exclude<ArtId, PhotoId>; style?: React.CSSProperties }> = ({ id, style }) => (
  <svg
    viewBox="0 0 600 800"
    preserveAspectRatio="xMidYMid slice"
    style={{ width: "100%", height: "100%", display: "block", ...style }}
  >
    {ART[id]}
  </svg>
);

/** Draw an artwork inside an existing <svg>, filling (x, y, w, h) like "cover". */
export const ArtInSvg: React.FC<{ id: ArtId; x: number; y: number; w: number; h: number }> = ({ id, x, y, w, h }) => {
  if (id in PHOTOS) {
    const p = PHOTOS[id as PhotoId];
    return <image href={staticFile(p.src)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />;
  }
  return (
    <svg x={x} y={y} width={w} height={h} viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
      {ART[id as Exclude<ArtId, PhotoId>]}
    </svg>
  );
};
