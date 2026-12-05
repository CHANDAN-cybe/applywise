import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/layout/Navbar";

export const metadata = {
  title: "ApplyWise – AI job application tracker",
  description:
    "Track every job application in one place, discover remote roles, and use AI to autofill applications, score your fit and draft cover letters.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Providers>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
          <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-xs text-slate-400 sm:px-6">
            ApplyWise · Your data stays in your browser · Job listings from{" "}
            <a href="https://remotive.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600">
              Remotive
            </a>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
