import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UPI Shield: AI-Powered UPI Scam Detector",
  description: "Paste any suspicious UPI message or upload a screenshot. UPI Shield analyzes it instantly and tells you if it is a scam, with the exact scam type and what to do.",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "UPI Shield: AI-Powered UPI Scam Detector",
    description: "Instantly detect UPI payment scams with AI. Supports text messages and screenshots.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "light" }}>
      <body style={{ background: "#f5f1ec", color: "#0f0e0d" }}>{children}</body>
    </html>
  );
}
