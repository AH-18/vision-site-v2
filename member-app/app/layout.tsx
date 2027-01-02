import type { Metadata } from "next";
import { Archivo, Covered_By_Your_Grace, Figtree } from "next/font/google";
import "./globals.css";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import { AuthProvider } from "./providers";

const archivo = Archivo({
  axes: ["wdth"],
  variable: "--font-archivo",
  subsets: ["latin"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const grace = Covered_By_Your_Grace({
  weight: "400",
  variable: "--font-grace",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VISION® — Member Platform",
  description: "We see what you can't.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${figtree.variable} ${grace.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        <AuthProvider>
          <TopBar />
          <main className="flex-1 pb-20 pt-20">{children}</main>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
