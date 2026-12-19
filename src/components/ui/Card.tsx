import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

export type CardVariant = 'outlined' | 'interactive' | 'accent';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  variant?: CardVariant;
  padding?: 'md' | 'lg' | 'none';
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  outlined: 'border-outline-variant',
  interactive:
    'border-outline-variant transition-[border-color,transform] duration-state-change ease-state-change hover:border-acid-lime hover:-translate-y-0.5',
  accent: 'border-acid-lime',
};

const PADDING_CLASSES: Record<'md' | 'lg' | 'none', string> = {
  none: '',
  md: 'p-gutter-md',
  lg: 'p-gutter-lg',
};

/** Neo-brutalist sharp-edged surface container card. */
export function Card({
  as: Component = 'div',
  variant = 'outlined',
  padding = 'lg',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <Component
      className={`bg-surface-container border rounded-none ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}
