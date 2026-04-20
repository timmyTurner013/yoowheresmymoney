"use client";

import { useEffect, useState } from "react";

// Seeded random (mulberry32)
function seededRand(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

const CURRENCIES = ["$", "€", "£", "¥"];

// Different sketch themes
type ThemeName = "coins" | "bills" | "wallet" | "piggy" | "safe" | "card";

const THEMES: ThemeName[] = ["coins", "bills", "wallet", "piggy", "safe", "card"];

function SketchedShape({
  theme,
  x,
  y,
  size,
  rot,
}: {
  theme: ThemeName;
  x: number;
  y: number;
  size: number;
  rot: number;
}) {
  const transform = `translate(${x},${y}) rotate(${rot}) scale(${size / 40})`;
  switch (theme) {
    case "coins":
      return (
        <g transform={transform}>
          <circle cx="0" cy="0" r="20" fill="none" stroke="#777" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="14" fill="none" stroke="#777" strokeWidth="0.6" />
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fontFamily="var(--font-patrick), cursive"
            fontSize="14"
            fill="#777"
          >
            $
          </text>
        </g>
      );
    case "bills":
      return (
        <g transform={transform}>
          <rect
            x="-26"
            y="-14"
            width="52"
            height="28"
            rx="3"
            fill="none"
            stroke="#777"
            strokeWidth="1"
          />
          <rect
            x="-22"
            y="-10"
            width="44"
            height="20"
            rx="2"
            fill="none"
            stroke="#777"
            strokeWidth="0.5"
          />
          <circle cx="0" cy="0" r="6" fill="none" stroke="#777" strokeWidth="0.6" />
        </g>
      );
    case "wallet":
      return (
        <g transform={transform}>
          <rect
            x="-24"
            y="-14"
            width="48"
            height="28"
            rx="4"
            fill="none"
            stroke="#777"
            strokeWidth="1"
          />
          <line x1="-24" y1="-4" x2="24" y2="-4" stroke="#777" strokeWidth="0.7" />
          <circle cx="14" cy="4" r="3" fill="none" stroke="#777" strokeWidth="0.8" />
        </g>
      );
    case "piggy":
      return (
        <g transform={transform}>
          <ellipse cx="0" cy="2" rx="22" ry="14" fill="none" stroke="#777" strokeWidth="1.2" />
          <circle cx="-12" cy="-2" r="2" fill="#777" />
          <path d="M 12 -2 Q 18 -4 20 0" fill="none" stroke="#777" strokeWidth="1" />
          <line x1="-14" y1="14" x2="-14" y2="20" stroke="#777" strokeWidth="1" />
          <line x1="14" y1="14" x2="14" y2="20" stroke="#777" strokeWidth="1" />
          <line x1="-4" y1="-10" x2="4" y2="-10" stroke="#777" strokeWidth="1.2" />
        </g>
      );
    case "safe":
      return (
        <g transform={transform}>
          <rect
            x="-20"
            y="-20"
            width="40"
            height="40"
            rx="3"
            fill="none"
            stroke="#777"
            strokeWidth="1.2"
          />
          <circle cx="0" cy="0" r="10" fill="none" stroke="#777" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="2" fill="#777" />
          <line x1="0" y1="-10" x2="0" y2="-6" stroke="#777" strokeWidth="0.8" />
          <line x1="0" y1="10" x2="0" y2="6" stroke="#777" strokeWidth="0.8" />
        </g>
      );
    case "card":
      return (
        <g transform={transform}>
          <rect
            x="-22"
            y="-14"
            width="44"
            height="28"
            rx="3"
            fill="none"
            stroke="#777"
            strokeWidth="1"
          />
          <rect
            x="-18"
            y="-8"
            width="10"
            height="6"
            rx="1"
            fill="none"
            stroke="#777"
            strokeWidth="0.6"
          />
          <line x1="-18" y1="6" x2="18" y2="6" stroke="#777" strokeWidth="0.5" />
          <line x1="-18" y1="9" x2="10" y2="9" stroke="#777" strokeWidth="0.5" />
        </g>
      );
  }
}

export default function Wallpaper() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Pick today's themes (2-3 rotating)
  const today = new Date();
  const seed = today.getFullYear() * 1000 + dayOfYear(today);
  const rand = seededRand(seed);

  // Generate shapes
  const shapes: {
    theme: ThemeName;
    x: number;
    y: number;
    size: number;
    rot: number;
  }[] = [];

  // Use 2 themes today
  const themeA = THEMES[Math.floor(rand() * THEMES.length)];
  const themeB = THEMES[Math.floor(rand() * THEMES.length)];

  const VIEWBOX_W = 1600;
  const VIEWBOX_H = 900;

  for (let i = 0; i < 18; i++) {
    shapes.push({
      theme: i % 2 === 0 ? themeA : themeB,
      x: rand() * VIEWBOX_W,
      y: rand() * VIEWBOX_H,
      size: 30 + rand() * 40,
      rot: (rand() - 0.5) * 40,
    });
  }

  // Currency symbols
  const floats: { char: string; x: number; y: number; size: number; rot: number }[] = [];
  for (let i = 0; i < 14; i++) {
    floats.push({
      char: CURRENCIES[Math.floor(rand() * CURRENCIES.length)],
      x: rand() * VIEWBOX_W,
      y: rand() * VIEWBOX_H,
      size: 28 + rand() * 36,
      rot: (rand() - 0.5) * 30,
    });
  }

  if (!mounted) {
    // Avoid SSR mismatch — render blank wallpaper on server
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ background: "var(--wallpaper-bg)" }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{ background: "var(--wallpaper-bg)" }}
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        style={{ opacity: 0.055 }}
      >
        {shapes.map((s, i) => (
          <SketchedShape key={i} {...s} />
        ))}
        {floats.map((f, i) => (
          <text
            key={`f-${i}`}
            x={f.x}
            y={f.y}
            fontFamily="var(--font-patrick), cursive"
            fontSize={f.size}
            fill="#555"
            transform={`rotate(${f.rot} ${f.x} ${f.y})`}
          >
            {f.char}
          </text>
        ))}
      </svg>
    </div>
  );
}
