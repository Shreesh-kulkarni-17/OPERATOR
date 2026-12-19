import type { CSSProperties, ElementType, ReactNode } from 'react';
import {
  MOTION_DISTANCE,
  MOTION_DURATION,
  MOTION_EASING,
  getStaggerDelay,
} from './tokens';
import { useInViewReveal } from './useInViewReveal';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  direction?: RevealDirection;
  distance?: number;
  delay?: number;
  duration?: number;
  /** Optional gate (e.g. wait for boot sequence) before showing. */
  ready?: boolean;
  className?: string;
  style?: CSSProperties;
}

function getHiddenTransform(direction: RevealDirection, distance: number): string {
  switch (direction) {
    case 'up':
      return `translate3d(0, ${distance}px, 0)`;
    case 'down':
      return `translate3d(0, -${distance}px, 0)`;
    case 'left':
      return `translate3d(${distance}px, 0, 0)`;
    case 'right':
      return `translate3d(-${distance}px, 0, 0)`;
    case 'none':
    default:
      return 'translate3d(0, 0, 0)';
  }
}

/**
 * Scroll-triggered entrance wrapper using GPU-friendly transform + opacity.
 * Honors prefers-reduced-motion and falls back to visible automatically.
 */
export function Reveal({
  children,
  as: Component = 'div',
  direction = 'up',
  distance = MOTION_DISTANCE.standard,
  delay = 0,
  duration = MOTION_DURATION.reveal,
  ready = true,
  className = '',
  style,
}: RevealProps) {
  const { ref, isVisible, reducedMotion } = useInViewReveal<HTMLDivElement>();
  const active = ready && isVisible;

  const transitionStyle: CSSProperties = reducedMotion
    ? {}
    : {
        opacity: active ? 1 : 0,
        transform: active
          ? 'translate3d(0, 0, 0)'
          : getHiddenTransform(direction, distance),
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: MOTION_EASING.standard,
      };

  return (
    <Component
      ref={ref}
      className={className}
      style={{ ...transitionStyle, ...style }}
    >
      {children}
    </Component>
  );
}

interface StaggerItemProps {
  index: number;
  step?: number;
  children: ReactNode;
  direction?: RevealDirection;
  ready?: boolean;
  className?: string;
}

/** Convenience wrapper for staggered grid/card/timeline entrances. */
export function StaggerItem({
  index,
  step,
  children,
  direction = 'up',
  ready = true,
  className = '',
}: StaggerItemProps) {
  return (
    <Reveal
      direction={direction}
      distance={MOTION_DISTANCE.standard}
      delay={getStaggerDelay(index, step)}
      ready={ready}
      className={className}
    >
      {children}
    </Reveal>
  );
}

interface TextRevealProps {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  ready?: boolean;
  className?: string;
}

/**
 * Cinematic masked editorial text reveal using clip-path + upward translation.
 */
export function TextReveal({
  children,
  as: Component = 'div',
  delay = 0,
  ready = true,
  className = '',
}: TextRevealProps) {
  const { ref, isVisible, reducedMotion } = useInViewReveal<HTMLDivElement>();
  const active = ready && isVisible;

  const transitionStyle: CSSProperties = reducedMotion
    ? {}
    : {
        opacity: active ? 1 : 0,
        clipPath: active ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
        transform: active
          ? 'translate3d(0, 0, 0)'
          : `translate3d(0, ${MOTION_DISTANCE.text}px, 0)`,
        transitionProperty: 'opacity, clip-path, transform',
        transitionDuration: `${MOTION_DURATION.textReveal}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: MOTION_EASING.standard,
      };

  return (
    <Component ref={ref} className={className} style={transitionStyle}>
      {children}
    </Component>
  );
}
