import { useState, useCallback, useRef, useEffect } from "react";

type FullscreenElement = HTMLElement & {
    webkitRequestFullscreen?: () => void;
    msRequestFullscreen?: () => void;
};

function getFullscreenElement(): Element | null {
    return (
        document.fullscreenElement ||
        (document as Document & { webkitFullscreenElement?: Element })
            .webkitFullscreenElement ||
        (document as Document & { msFullscreenElement?: Element })
            .msFullscreenElement ||
        null
    );
}

export function useFullscreen() {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const toggleFullscreen = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;

        const fsEl = getFullscreenElement();

        if (!fsEl) {
            const anyEl = el as FullscreenElement;
            const req =
                el.requestFullscreen ||
                anyEl.webkitRequestFullscreen ||
                anyEl.msRequestFullscreen;
            if (req) {
                Promise.resolve(req.call(el)).catch((err: unknown) => {
                    console.error("Plein écran indisponible :", err);
                });
            }
        } else {
            const exit =
                document.exitFullscreen ||
                (document as Document & { webkitExitFullscreen?: () => void })
                    .webkitExitFullscreen ||
                (document as Document & { msExitFullscreen?: () => void })
                    .msExitFullscreen;
            exit?.call(document);
        }
    }, []);

    useEffect(() => {
        const sync = () => setIsFullscreen(!!getFullscreenElement());

        document.addEventListener("fullscreenchange", sync);
        document.addEventListener("webkitfullscreenchange", sync as EventListener);
        return () => {
            document.removeEventListener("fullscreenchange", sync);
            document.removeEventListener(
                "webkitfullscreenchange",
                sync as EventListener,
            );
        };
    }, []);

    return { isFullscreen, toggleFullscreen, containerRef };
}
