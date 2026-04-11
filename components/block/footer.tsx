import Link from "next/link";
import { Icon } from "@iconify/react";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t border-border bg-transparent relative z-20">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Image
            src="/assets/logo/logo.png"
            alt="Slater Security Logo"
            width={32}
            height={32}
            className="object-contain"
          />
          <span className="text-base font-bold tracking-tight text-foreground">
            Slater<span className="font-light">Security</span>
          </span>
        </div>

        <p className="text-sm text-muted-foreground font-light text-center md:text-left">
          &copy; {new Date().getFullYear()} Slater Security. Tous droits
          réservés. Intelligence artificielle et aéronautique.
        </p>

        <div className="flex gap-4">
          <Link
            href="/login"
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Connexion sécurisée"
          >
            <Icon
              icon="solar:lock-keyhole-minimalistic-bold"
              className="text-xl"
            />
          </Link>
          <Link
            href="/login"
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Accéder à la plateforme"
          >
            <Icon icon="solar:widget-3-bold" className="text-xl" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
