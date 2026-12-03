import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Jessy Caterers | Christmas Biryani Bucket — Limited 1,000 Edition",
  description:
    "Order Jessy Caterers exclusive Christmas Biryani Bucket (Biryani, Onion Raita, Brinjal Pachadi, Chicken 65 & Bread Halwa). Limited 1,000 buckets across Areas A, B & C.",
  icons: {
    icon: "/images/jc-icon.png",
    shortcut: "/images/jc-icon.png",
    apple: "/images/jc-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#110707] text-[#FFFDF8] font-sans selection:bg-[#C80815] selection:text-white">
        {children}
      </body>
    </html>
  );
}
