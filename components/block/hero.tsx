"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import Link from "next/link";
import SceneClient from "@/components/3d/SceneClient";

export function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center pt-32 pb-20 px-4 bg-background overflow-hidden text-foreground">
      {/* Background Grid Lines & Glow - Exact match to Veroapp style */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        {/* Soft center glow */}
        <div className="absolute w-[800px] h-[600px] bg-linear-to-t from-primary/10 via-primary/5 to-transparent blur-3xl rounded-[100%]" />

        {/* Very thin grey intersecting grid lines typical of the image */}
        <div className="absolute top-0 bottom-0 left-1/3 w-px bg-linear-to-b from-transparent via-border to-transparent opacity-50" />
        <div className="absolute top-0 bottom-0 right-1/3 w-px bg-linear-to-b from-transparent via-border to-transparent opacity-50" />
        <div className="absolute top-[40%] left-0 right-0 h-px bg-linear-to-r from-transparent via-border to-transparent opacity-50" />

        {/* 4 point crosshairs at intersections */}
        <div className="absolute top-[40%] left-1/3 -translate-x-1/2 -translate-y-1/2 w-4 h-4">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_calc(50%-0.5px),#d1d5db_calc(50%-0.5px),#d1d5db_calc(50%+0.5px),transparent_calc(50%+0.5px)),linear-gradient(to_bottom,transparent_calc(50%-0.5px),#d1d5db_calc(50%-0.5px),#d1d5db_calc(50%+0.5px),transparent_calc(50%+0.5px))]" />
        </div>
        <div className="absolute top-[40%] right-1/3 translate-x-1/2 -translate-y-1/2 w-4 h-4">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_calc(50%-0.5px),#d1d5db_calc(50%-0.5px),#d1d5db_calc(50%+0.5px),transparent_calc(50%+0.5px)),linear-gradient(to_bottom,transparent_calc(50%-0.5px),#d1d5db_calc(50%-0.5px),#d1d5db_calc(50%+0.5px),transparent_calc(50%+0.5px))]" />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center">
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-2 mb-8 bg-muted/50 border border-border rounded-full py-1.5 px-2 shadow-sm"
        >
          <span className="bg-foreground text-background text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
            Lancement
          </span>
          <span className="text-xs text-muted-foreground pr-2">
            Slater Security V.0.0.1
          </span>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="text-[3.5rem] md:text-[5rem] font-semibold tracking-tight leading-[1.1] mb-6 max-w-4xl"
        >
          <span className="text-foreground">
            Renforcez votre sécurité avec la{" "}
          </span>
          <span className="text-transparent bg-clip-text bg-linear-to-r from-primary via-black dark:via-white to-primary">
            surveillance par drone{" "}
          </span>
          <span> et la précision de l'IA</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 font-light"
        >
          Notre plateforme accompagne la surveillance par drones sur vos
          périmètres, avec des algorithmes d&apos;aide à la détection et une
          vision opérationnelle en temps réel.
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-20"
        >
          <Link href="/login" className="group">
            <Button size="lg" variant={"default"} className=" ">
              Accéder à l&apos;espace client
              <Icon
                icon="si:arrow-right-line"
                className="size-6 group-hover:translate-x-1 transition-transform"
              />
            </Button>
          </Link>
          <Link href="#solutions">
            <Button size="lg" variant="outline" className="">
              Découvrir la plateforme
              <Icon icon="solar:play-broken" className="ml-2" />
            </Button>
          </Link>
        </motion.div>

        {/* Centerpiece 3D Visualization resembling the globe with floating UI cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="relative w-full max-w-4xl h-[450px] mx-auto "
        >
          {/* Faded edges mask on bottom */}
          <div className="absolute inset-0 z-20 pointer-events-none bg-linear-to-t from-accent via-transparent to-transparent h-full w-full bottom-0" />

          <div className="w-[800px] h-[800px] absolute top-10 left-1/2 -translate-x-1/2 rounded-full bg-linear-to-b from-accent to-transparent border border-primary/20 overflow-hidden shadow-[inset_0_0_80px_rgba(37,124,222,0.1)]">
            <SceneClient />
          </div>

          {/* Floating UI Card 1 */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-10 z-30 bg-background/90 backdrop-blur-md border border-border rounded-2xl p-3 flex items-center gap-3 shadow-xl"
          >
            <div className="w-10 h-10 rounded-sm bg-destructive/10 dark:bg-amber-400/10 flex items-center justify-center">
              <Icon
                icon="solar:danger-triangle-bold"
                className="text-destructive dark:text-amber-400 text-xl"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Alerte périmètre
              </p>
              <div className="flex gap-2 mt-1">
                <span className="text-[10px] font-medium px-2 py-0.5 bg-muted text-muted-foreground rounded">
                  Zone Nord
                </span>
                <span className="text-[10px] font-medium px-2 py-0.5 bg-muted text-muted-foreground rounded">
                  Urgent
                </span>
              </div>
            </div>
          </motion.div>

          {/* Floating UI Card 2 */}
          <motion.div
            animate={{ y: [0, 15, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
            className="absolute top-[40%] right-0 z-30 bg-background/90 backdrop-blur-md border border-border rounded-2xl p-2 flex items-center gap-3 shadow-xl"
          >
            <div className="p-1 rounded-md border bg-primary/10 flex items-center justify-center">
              <Icon
                icon="arcticons:flygo-drone-controller"
                className="text-primary dark:text-white text-5xl"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Drone Alpha-1
              </p>
              <div className="flex gap-2 mt-1">
                <span className="text-[10px] font-medium px-2 py-0.5 bg-muted text-muted-foreground rounded">
                  En vol
                </span>
                <span className="text-[10px] font-medium px-2 py-0.5 bg-muted text-muted-foreground rounded">
                  100% Bat
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Trusted By Section (matching landing-2.webp) */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
          className="mt-[150px] w-full border-t border-border pt-10"
        >
          <p className="text-sm text-muted-foreground font-medium mb-6">
            Conçu pour s&apos;inscrire dans votre chaîne opérationnelle
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Icon icon="solar:map-bold-duotone" className="text-2xl text-primary" />
              <span className="font-medium text-sm text-foreground">
                Cartographie et zones
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon="solar:videocamera-record-bold-duotone" className="text-2xl text-primary" />
              <span className="font-medium text-sm text-foreground">
                Flux vidéo et missions
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon="solar:shield-warning-bold-duotone" className="text-2xl text-primary" />
              <span className="font-medium text-sm text-foreground">
                Alertes et traçabilité
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
