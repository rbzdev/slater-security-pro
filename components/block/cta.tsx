"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Icon } from "@iconify/react";

export function CTA() {
  return (
    <section
      id="enterprise"
      className="scroll-mt-24 py-24 px-4 bg-background relative overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Soft gradient background matching NuroAI footer */}
      <div className="absolute inset-x-0 bottom-0 top-0 pointer-events-none">
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-pink-50/50 via-purple-50/30 to-transparent dark:from-primary/10 dark:via-primary/5" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
        {/* <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto w-fit py-1 px-3 rounded-full border border-border bg-background shadow-sm text-xs uppercase text-muted-foreground mb-6"
        >
          Déploiement entreprise
        </motion.div> */}

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-[2.5rem] md:text-[4rem] tracking-tight text-foreground leading-[1.1]"
        >
          Accélérez votre sécurité <br />
          <span className="text-foreground">
            grâce à l&apos;IA opérationnelle
          </span>
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="flex justify-center pt-4"
        >
          <Link href="/login">
            <Button size="lg" className="">
              Se connecter
              <Icon icon="si:arrow-right-line" />
            </Button>
          </Link>
        </motion.div>

        {/* Decorative mini UI mock at bottom matching NuroAI supercharge section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mt-16 relative mx-auto max-w-2xl bg-card border border-border rounded-t-xl shadow-2xl overflow-hidden translate-y-12"
        >
          {/* macOS-style top bar */}
          <div className="h-6 bg-muted/50 border-b border-border flex items-center px-4 gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30"></div>
          </div>
          {/* Mock content */}
          <div className="h-48 bg-card p-6 opacity-30 flex gap-4">
            <div className="w-1/4 space-y-3">
              <div className="w-3/4 h-3 bg-primary/20 dark:bg-muted rounded-full"></div>
              <div className="w-full h-2 bg-primary/20 dark:bg-muted/50 rounded-full"></div>
              <div className="w-full h-2 bg-primary/40 dark:bg-muted/50 rounded-full"></div>
              <div className="w-1/2 h-2 bg-primary/20 dark:bg-muted/50 rounded-full"></div>

              <div className="flex flex-col">
                <p className="text-start text-sm"> Tableau d&apos;admin. </p>
                <p className="text-start text-xs text-muted-foreground">
                  Gestion et monitoring
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div className="w-1/3 h-4 bg-primary/60 dark:bg-muted rounded-full"></div>
              <div className="w-full h-32 bg-primary/20 dark:bg-muted/80 rounded-xl border border-border"></div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
