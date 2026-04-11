import type { Metadata } from "next";
import { Navbar } from "@/components/block/navbar";
import { Hero } from "@/components/block/hero";
import { Sensors } from "@/components/block/sensors";
import { Features } from "@/components/block/features";
import { CTA } from "@/components/block/cta";
import { Footer } from "@/components/block/footer";

export const metadata: Metadata = {
  title: "Slater Security — Surveillance par drone et IA",
  description:
    "Plateforme de supervision de missions drone : cartographie, alertes intelligentes, pilotage et reporting pour les équipes sécurité et opérations.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/20 selection:text-primary flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <Sensors />

        <Features />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}
