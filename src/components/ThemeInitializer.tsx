"use client";

import { useEffect } from "react";
import { getSessionUserId, getUserById } from "@/lib/storage";

export default function ThemeInitializer() {
  useEffect(() => {
    const id = getSessionUserId();
    if (id) {
      const user = getUserById(id);
      if (user?.darkMode) {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
    }
  }, []);
  return null;
}
