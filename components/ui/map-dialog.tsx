"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFullscreen } from "@/lib/hooks/use-fullscreen";

interface MapDialogProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export function MapDialog({
  open,
  onClose,
  children,
  title = "Carte",
  description,
}: MapDialogProps) {
  const { isFullscreen, toggleFullscreen, containerRef } = useFullscreen();

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={containerRef}
      className={cn(
        "fixed inset-0 z-[9999] bg-background transition-all duration-300",
        isFullscreen && "z-[99999]",
      )}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-[10000] bg-background/95 backdrop-blur-sm border-b p-4 flex items-center justify-between">
        <div className="flex-1">
          <h2 className="text-lg font-semibold">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className="cursor-pointer hover:scale-110 transition-transform"
            title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
          >
            <Icon
              icon={isFullscreen ? "mdi:fullscreen-exit" : "mdi:fullscreen"}
              className="h-5 w-5"
            />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="cursor-pointer hover:scale-110 transition-transform"
            title="Fermer"
          >
            <Icon icon="mdi:close" className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="h-full w-full pt-20">{children}</div>
    </div>
  );
}
