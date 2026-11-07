import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";

const noto = Noto_Sans({ subsets: ["latin", "devanagari"], variable: "--font-noto" });

export const metadata: Metadata = {
  metadataBase: new URL("https://bataiye.vercel.app"),
  title: "Bataiye — tell the doctor in your own language",
  description:
    "Voice symptom intake for Indian clinics. Patients speak in their own language while they wait; the doctor gets a clear summary.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#115e59",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${noto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
