// ==============================
// IMPORTS
// ==============================

// External:
import { useLayoutEffect, useRef, type ReactNode } from "react";

// Internal:
import { prefersReducedMotion } from "../whip/whipMotion.ts";
import {
    getOpeningEdges,
    getPanelPath,
    getResizingEdges,
    OPEN_DURATION,
    RESIZE_DURATION,
    type PanelEdges,
} from "./liquidPanelShape.ts";
import styles from "./LiquidPanel.module.css";

// ==============================
// TYPES
// ==============================

interface LiquidPanelProps {
    /** Diameter of the round button that opens the panel, above its right corner, in pixels. */
    buttonSize: number;
    /** Space between the button and the panel, in pixels. */
    buttonGap: number;
    children: ReactNode;
}

// ==============================
// CONSTANTS
// ==============================

const CORNER_RADIUS = 20;

// ==============================
// PANEL
// ==============================

/** Background of a menu that comes out of its button like a drop and adapts to its content. */
export function LiquidPanel({ buttonSize, buttonGap, children }: LiquidPanelProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const pathRef = useRef<SVGPathElement>(null);

    // Drawn without React, because it changes in every frame.
    useLayoutEffect(() => {
        const content = contentRef.current!;

        let frame = 0;
        let target = getContentEdges();
        // It starts behind the button.
        let current: PanelEdges = {
            top: -buttonGap - buttonSize,
            right: target.right,
            bottom: -buttonGap,
            left: target.right - buttonSize,
        };

        function getContentEdges(): PanelEdges {
            return { top: 0, right: content.offsetWidth, bottom: content.offsetHeight, left: 0 };
        }

        function draw(edges: PanelEdges, pinch: number) {
            const path = getPanelPath(edges, CORNER_RADIUS, pinch);

            current = edges;
            pathRef.current!.setAttribute("d", path);
            content.style.clipPath = `path("${path}")`;
        }

        function finish() {
            draw(target, 0);
            // Not needed at rest, and it would cut the focus outlines.
            content.style.clipPath = "";
        }

        function animate(getEdges: typeof getOpeningEdges, duration: number) {
            cancelAnimationFrame(frame);

            if (prefersReducedMotion()) {
                finish();
                return;
            }

            const from = current;
            const startTime = performance.now();

            function step() {
                const time = performance.now() - startTime;

                if (time >= duration) {
                    finish();
                    return;
                }

                draw(getEdges(from, target, time), Math.sin((time / duration) * Math.PI));
                frame = requestAnimationFrame(step);
            }

            step();
        }

        animate(getOpeningEdges, OPEN_DURATION);

        const observer = new ResizeObserver(() => {
            const edges = getContentEdges();

            if (edges.bottom !== target.bottom || edges.right !== target.right) {
                target = edges;
                animate(getResizingEdges, RESIZE_DURATION);
            }
        });

        observer.observe(content);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [buttonSize, buttonGap]);

    return (
        <div className={styles.panel}>
            <svg className={styles.background} aria-hidden="true">
                <path ref={pathRef} />
            </svg>
            <div ref={contentRef} className={styles.content}>
                {children}
            </div>
        </div>
    );
}
