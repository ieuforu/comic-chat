import { useEffect } from "react";
import * as stylex from "@stylexjs/stylex";

import { styles } from "../styles";

interface LightboxProps {
  src: string | null;
  onClose: () => void;
}

export function Lightbox({ src, onClose }: LightboxProps) {
  useEffect(() => {
    if (!src) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div onClick={onClose} role="presentation" {...stylex.props(styles.lightbox)}>
      <img src={src} alt="放大查看" {...stylex.props(styles.lightboxImage)} />
    </div>
  );
}
