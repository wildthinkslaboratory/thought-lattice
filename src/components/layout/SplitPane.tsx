import { useRef, useState } from "react";
import type { ReactNode, PointerEvent } from "react";

import styles from "./SplitPane.module.css";

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  initialRatio?: number;
  inert?: boolean;
}

const MIN_RATIO = 0.2;
const MAX_RATIO = 0.8;
const DIVIDER_WIDTH = 6;

export default function SplitPane({
  left,
  right,
  initialRatio = 0.6,
  inert = false,
}: SplitPaneProps) {
  const [ratio, setRatio] = useState(initialRatio);
  const [isResizing, setIsResizing] = useState(false);

  const containerRef = useRef<HTMLElement>(null);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    setIsResizing(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (
      !event.currentTarget.hasPointerCapture(event.pointerId) ||
      !containerRef.current
    ) {
      return;
    }

    const bounds = containerRef.current.getBoundingClientRect();

    const availableWidth = bounds.width - DIVIDER_WIDTH;

    if (availableWidth <= 0) {
      return;
    }

    const position = event.clientX - bounds.left - DIVIDER_WIDTH / 2;

    const nextRatio = position / availableWidth;

    setRatio(Math.max(MIN_RATIO, Math.min(MAX_RATIO, nextRatio)));
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>): void {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    setIsResizing(false);
  }

  return (
    <main
      ref={containerRef}
      inert={inert}
      className={`${styles.container} ${isResizing ? styles.resizing : ""}`}
      style={{
        gridTemplateColumns: `
          minmax(0, ${ratio}fr)
          ${DIVIDER_WIDTH}px
          minmax(0, ${1 - ratio}fr)
        `,
      }}
    >
      {left}

      <div
        className={styles.divider}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={() => setIsResizing(false)}
      />

      {right}
    </main>
  );
}
