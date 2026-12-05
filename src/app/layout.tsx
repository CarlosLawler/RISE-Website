import type { Metadata } from "next";
import Script from "next/script";
import { Barlow, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ChurchCenterModalExtras from "./components/layout/ChurchCenterModalExtras";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RISE Discipleship Network",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${barlow.variable} antialiased`}
      >
        {children}
        {/* Planning Center's Church Center modal: links marked data-open-in-church-center-modal="true"
            (e.g. Give in the nav bar) open in a pop-up over the site instead of a new tab. It must be
            loaded from this exact URL. */}
        <Script src="https://js.churchcenter.com/modal/v1" strategy="lazyOnload" />
        <ChurchCenterModalExtras />
      </body>
    </html>
  );
}
