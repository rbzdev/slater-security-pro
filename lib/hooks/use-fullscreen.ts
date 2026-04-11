import { useState, useCallback, useRef, useEffect } from "react";

export function useFullscreen() {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const toggleFullscreen = useCallback(() => {
        if (!containerRef.current) return;

        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen().catch((err: any) => {
                console.error(
                    `Error attempting to enable full-screen mode: ${err.message}`,
                );
            });
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            // No need to set state here, effect will handle it
        }
    }, []);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    return { isFullscreen, toggleFullscreen, containerRef };
}
