"use client";

import { ReactNode } from "react";
import Wallpaper from "./Wallpaper";

interface PanelProps {
  children: ReactNode;
  showNav?: boolean;
}

export default function Panel({ children }: PanelProps) {
  return (
    <>
      <Wallpaper />
      <div className="relative z-10 w-full h-screen flex items-center justify-center p-4">
        <div
          className="panel relative flex flex-col overflow-hidden"
          style={{
            width: "62.5%",
            maxWidth: "460px",
            minWidth: "340px",
            height: "94vh",
            background: "var(--panel-bg)",
            borderRadius: "18px",
            boxShadow: "var(--panel-shadow)",
          }}
        >
          <div className="panel-hatch" />
          <div className="relative z-10 flex flex-col flex-1 min-h-0">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
