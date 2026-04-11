"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { clearClientSession } from "@/lib/actions/user";
import { useRouter } from "next/navigation";
import { useUser } from "@/components/UserProvider";
import { Icon } from "@iconify/react";
import "./pilote.css";

export default function PilotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { setUser } = useUser();
  const [isDjiBridge, setIsDjiBridge] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsDjiBridge(!!(window as any).djiBridge);
    }
  }, []);

  const handleLogout = async () => {
    await clearClientSession();
    setUser(null);
    router.push("/login");
  };

  return (
    <div className={`pilote-layout ${isDjiBridge ? "light" : ""}`}>
      <header className="pilote-header">
        <div className="header-container">
          <div className="header-logo-container">
            <Link href="/pilote" className="logo-link">
              <Image
                src="/assets/logo/logo.png"
                alt="Slater Security"
                width={40}
                height={40}
                className="w-8 h-8"
              />
              <div className="logo-text-group">
                <span className="logo-title">SLATER</span>
                <span className="logo-subtitle">SECURITY</span>
              </div>

              <div
                style={{
                  height: "1px",
                  width: "60px",
                  borderRadius: "",
                  backgroundColor: "#257CDE",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              ></div>
            </Link>
          </div>
          <div className="header-actions">
            <button
              onClick={handleLogout}
              className="pilote-button button-ghost logout-hover"
            >
              <Icon icon="solar:logout-2-broken" className="size-4" />
              <span className="hidden-mobile">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>
      <main className="pilote-main">{children}</main>
    </div>
  );
}
