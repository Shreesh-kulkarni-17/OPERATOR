import { useEffect, useState, type ReactNode } from 'react';
import { MOTION_DURATION, MOTION_EASING } from './tokens';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface PanelTransitionProps {
  open: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Smooth mount/unmount transition for expandable drawers, dossiers, and panels.
 * Uses surface-enter (240ms) and surface-exit (160ms) design tokens.
 */
export function PanelTransition({
  open,
  children,
  className = '',
}: PanelTransitionProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(open);

  useEffect(() => {
    if (reducedMotion) {
      setMounted(open);
      setVisible(open);
      return;
    }

    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, MOTION_DURATION.surfaceExit);

    return () => window.clearTimeout(timer);
  }, [open, reducedMotion]);

  if (!mounted) return null;

  const style = reducedMotion
    ? undefined
    : {
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 6px, 0)',
        transitionProperty: 'opacity, transform',
        transitionDuration: `${visible ? MOTION_DURATION.surfaceEnter : MOTION_DURATION.surfaceExit}ms`,
        transitionTimingFunction: visible
          ? MOTION_EASING.standard
          : MOTION_EASING.exit,
      };

  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
