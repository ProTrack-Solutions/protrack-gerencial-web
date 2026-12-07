import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Bricolage_Grotesque } from "next/font/google";
import logo from "@/assets/logo-gerencial-dark.svg";
import { Footer } from "../(landingpage)/components/Footer";
import "../(landingpage)/landing-theme.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`landing-light ${display.variable} min-h-screen bg-background text-foreground`}>
      <header className="bg-[hsl(var(--night))]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-5">
          <Link href="/" aria-label="ProTrack Gerencial, página inicial">
            <Image src={logo} alt="ProTrack Gerencial" width={170} height={40} className="h-9 w-auto" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white/85 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar ao site
          </Link>
        </div>
      </header>
      <main id="conteudo" className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}
