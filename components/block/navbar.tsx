"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggler } from "@/components/ui/theme-toggler";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

const navLinks = [
  { href: "#features", label: "Fonctionnalités" },
  { href: "#solutions", label: "Solutions" },
  // { href: "#enterprise", label: "Entreprise" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-background/80 backdrop-blur-xl border-b border-border">
      <Link href="/" className="flex items-center gap-2 shrink-0 min-w-0">
        <Image
          src="/assets/logo/logo.png"
          alt="Slater Security Logo"
          width={32}
          height={32}
          className="object-contain shrink-0"
        />
        <span className="text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
          Slater<span className="font-light">Security</span>
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
        {navLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="hover:text-foreground transition-colors"
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggler className="" />

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(100vw-2rem,320px)]">
            <SheetHeader>
              <SheetTitle className="text-left">Navigation</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 mt-8">
              {navLinks.map(({ href, label }) => (
                <SheetClose asChild key={href}>
                  <Link
                    href={href}
                    className="py-3 px-1 text-base font-medium text-foreground border-b border-border hover:text-primary transition-colors"
                  >
                    {label}
                  </Link>
                </SheetClose>
              ))}
              <div className="flex flex-col gap-3 mt-6">
                <SheetClose asChild>
                  <Link href="/login">
                    <Button variant="outline" className="w-full">
                      Connexion
                    </Button>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/login">
                    <Button className="w-full">Accéder à la plateforme</Button>
                  </Link>
                </SheetClose>
              </div>
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/login" className="hidden md:inline-flex">
          <Button variant="outline">Connexion</Button>
        </Link>
        <Link href="/login" className="hidden md:inline-flex">
          <Button>Accéder à la plateforme</Button>
        </Link>
      </div>
    </nav>
  );
}
