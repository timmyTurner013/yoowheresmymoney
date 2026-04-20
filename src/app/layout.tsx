import type { Metadata } from "next";
import { Quicksand, Patrick_Hand } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import ThemeInitializer from "@/components/ThemeInitializer";

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const patrickHand = Patrick_Hand({
  variable: "--font-patrick-hand",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "yoowheresmymoney",
  description: "where did my money go? let's find out.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${quicksand.variable} ${patrickHand.variable}`}>
      <body>
        <ThemeInitializer />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
