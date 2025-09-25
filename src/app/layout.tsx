import type { Metadata } from "next";
import HeaderAuth from "@/components/HeaderAuth";
import MobileNav from "@/components/MobileNav";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CBSE Study Hub",
  description: "CBSE subjects, chapters, resources, sample papers, and more.",
  metadataBase: new URL("http://localhost:3000"),
  openGraph: {
    title: "CBSE Study Hub",
    description: "CBSE subjects, chapters, resources, sample papers, and more.",
    url: "/",
    siteName: "CBSE Study Hub",
    type: "website",
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <header className="w-full border-b border-black/10 bg-[#faf6ef]/90 backdrop-blur supports-[backdrop-filter]:bg-[#faf6ef]/70">
          <div className="max-w-6xl mx-auto flex items-center gap-4 px-4 h-14">
            <a href="/" className="font-semibold tracking-tight">CBSE Study Hub</a>
            <nav className="ml-auto hidden sm:flex items-center gap-2">
              <form action="/search" className="hidden sm:block">
                <input
                  name="q"
                  placeholder="Search..."
                  className="h-9 w-64 rounded-md border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-black/10"
                />
              </form>
              <div className="relative group">
                <button className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Resources</button>
                <div className="absolute z-10 hidden group-hover:block bg-white shadow-md rounded-md mt-1 min-w-56 border border-black/10">
                  <a className="block px-3 py-2 hover:bg-black/5" href="/resources/rd-sharma">R.D. Sharma Solutions</a>
                  <a className="block px-3 py-2 hover:bg-black/5" href="/resources/ts-grewal">T.S. Grewal Solutions</a>
                  <a className="block px-3 py-2 hover:bg-black/5" href="/resources/ncert">NCERT/Textbook Solutions</a>
                </div>
              </div>
              <div className="relative group">
                <button className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Exams</button>
                <div className="absolute z-10 hidden group-hover:block bg-white shadow-md rounded-md mt-1 min-w-56 border border-black/10">
                  <a className="block px-3 py-2 hover:bg-black/5" href="/exams/sample-papers">CBSE Sample Papers</a>
                  <a className="block px-3 py-2 hover:bg-black/5" href="/exams/pyqs">Previous Year Questions (PYQs)</a>
                  <a className="block px-3 py-2 hover:bg-black/5" href="/exams/marking-schemes">Marking Schemes</a>
                </div>
              </div>
              <div className="relative group">
                <button className="h-9 px-3 rounded-md text-sm hover:bg-black/5">Extras</button>
                <div className="absolute z-10 hidden group-hover:block bg-white shadow-md rounded-md mt-1 min-w-56 border border-black/10">
                  <a className="block px-3 py-2 hover:bg-black/5" href="/extras/notes">Notes</a>
                  <a className="block px-3 py-2 hover:bg-black/5" href="/extras/formula-sheets">Formula Sheets</a>
                  <a className="block px-3 py-2 hover:bg-black/5" href="/extras/resources">Extra Resources</a>
                </div>
              </div>
              <HeaderAuth />
            </nav>
            <MobileNav />
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 py-6">
          {children}
        </main>
        <footer className="w-full border-t border-black/10 py-6 text-center text-sm text-black/60">
          © {new Date().getFullYear()} CBSE Study Hub
        </footer>
      </body>
    </html>
  );
}
