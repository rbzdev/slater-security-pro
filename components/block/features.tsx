"use client";

import { motion } from "framer-motion";
import { Icon } from "@iconify/react";

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-24 py-24 px-4 bg-muted/30 flex flex-col items-center border-t border-border"
    >
      <div className="max-w-6xl w-full mx-auto">
        <div className="text-center space-y-4 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-center gap-2 text-xs uppercase text-muted-foreground mb-4"
          >
            <Icon icon="solar:stars-minimalistic-bold" className="text-sm" />
            Fonctionnalités
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-[2.5rem] md:text-[3.5rem] tracking-tight text-foreground"
          >
            Tous les outils dont vous avez besoin
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto font-light"
          >
            Donnez l'avantage à vos équipes grâce à des fonctionnalités
            intelligentes conçues pour simplifier la sécurité et automatiser les
            repérages.
          </motion.p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-card rounded-xl p-4 shadow-sm border border-border/50 overflow-hidden relative flex flex-col"
          >
            <div className="flex-1 space-y-4 mb-8 relative z-10">
              <h3 className="text-2xl text-foreground">Reconnaissance IA</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Repérez instantanément les anomalies grâce à nos modèles de
                vision par ordinateur IA, conçus pour balayer de grandes
                propriétés.
              </p>
            </div>
            {/* Visual element representing UI */}
            <div className="relative h-48 w-full bg-muted/30 rounded-lg border border-border flex items-center justify-center overflow-hidden">
              <div className="absolute top-4 left-4 bg-background shadow-sm border border-border/50 rounded-sm p-3 flex gap-4 w-4/5 items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon icon="solar:scan-bold" className="text-primary" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="h-2 bg-muted rounded-full w-3/4"></div>
                  <div className="h-2 bg-muted/50 rounded-full w-1/2"></div>
                </div>
                <div className="py-1 px-3 rounded-full bg-primary/40 text-muted-foreground text-[10px] font-bold">
                  Match found
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl p-4 shadow-sm border border-border/50 overflow-hidden relative flex flex-col"
          >
            <div className="flex-1 space-y-4 mb-8 relative z-10">
              <h3 className="text-2xl text-foreground">
                Alertes en temps réel
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Prenez une longueur d'avance avec des notifications instantanées
                sur les mouvements détectés à l'intérieur de zones sensibles.
              </p>
            </div>
            {/* Visual element representing UI */}
            <div className="relative h-48 w-full bg-muted/30 rounded-lg border border-border flex flex-col items-center justify-center p-4 gap-3 overflow-hidden">
              <div className="w-[85%] bg-background shadow-sm border border-border/50 rounded-sm p-3 flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-destructive mt-1 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
                <div>
                  <p className="text-xs text-foreground">
                    Alerte critique identifiée
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1 line-clamp-1">
                    Une présence non-autorisée a été trouvée lors du parcours...
                  </p>
                </div>
                <span className="text-[10px] text-muted-foreground/50 ml-auto">
                  Now
                </span>
              </div>
              <div className="w-[85%] bg-background/50 border border-border rounded-lg p-3 flex items-start gap-3 scale-95 opacity-50">
                <div className="w-2 h-2 rounded-full bg-blue-400 mt-1"></div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Drone déployé avec succès
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
