import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./selected-work.css";
import "./skills.css";
import "./experience.css";
import "./contact.css";

export const metadata: Metadata = {
  title: "Amaan Khatri",
  description: "Amaan Khatri’s portfolio.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
