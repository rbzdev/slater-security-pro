"use client";

import { useEffect, useState } from "react";
// Components
import LoginForm from "./components/loginForm";
import SimpleLoginForm from "./components/simpleLoginForm";
// import { ThemeToggler } from "@/components/ui/theme-toggler";
import SceneClient from "@/components/3d/SceneClient";
import "./login.css";

export default function Login() {
  const [isDjiBridge, setIsDjiBridge] = useState<boolean | null>(null);

  useEffect(() => {
    // Give a tiny bit of time for bridge injection if necessary,
    // but usually it's immediate.
    const checkBridge = () => {
      setIsDjiBridge(!!(window as any).djiBridge);
    };

    checkBridge();
    // Re-check once after a small delay just in case of race condition in injection
    const timer = setTimeout(checkBridge, 500);
    return () => clearTimeout(timer);
  }, []);

  // Simple version for older browsers or non-DJI environments
  if (isDjiBridge) {
    return (
      <div className="login-page-container light">
        <div className="login-card">
          <div className="login-form-wrapper">
            <SimpleLoginForm />
          </div>
        </div>
      </div>
    );
  }

  // Modern version for DJI Bridge enabled environments
  return (
    <div className=" flex items-center justify-center min-h-screen bg-linear-to-br from-white via-white to-primary/30 dark:from-primary/20 dark:via-neutral-900  p-4">
      <div className=" flex flex-col sm:flex-row gap-4 border rounded-[28px] p-0 sm:p-6 w-full max-w-5xl bg-white dark:bg-transparent backdrop-blur-md dark:shadow-lg">
        {/* SHow drone */}

        <div className="flex w-full sm:w-1/2 h-[320px] sm:h-[550px]">
          <div className="w-full h-full sm:border rounded-2xl overflow-hidden">
            <SceneClient />
          </div>
        </div>

        {/* Login form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center ">
          <div className="w-full max-w-md">
            <LoginForm />
          </div>
        </div>
      </div>
      {/* <ThemeToggler duration={700} className="absolute top-4 right-4" /> */}
    </div>
  );
}
