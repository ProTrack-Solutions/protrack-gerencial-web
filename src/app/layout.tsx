import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import StripeProvider from "@/providers/stripe-provider";
import { Toaster } from "sonner";
import CookieConsent from "@/components/CookieConsent";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "ERP para Empresas: Estoque e Vendas | ProTrack Gerencial",
    template: "%s | ProTrack Gerencial",
  },
  description:
    "Sistema de gestão empresarial (ERP) para pequenas empresas: estoque, vendas parceladas, financeiro e clientes em uma única plataforma na nuvem, sem instalação.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={cn("font-sans", geist.variable)}>
      <body>
        <Toaster theme="light" richColors closeButton position="top-right" />
        <StripeProvider>{children}</StripeProvider>
        <CookieConsent />
      </body>
    </html>
  );
}
