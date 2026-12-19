import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'icon';
export type ButtonSize = 'md' | 'sm';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-gutter-sm font-label uppercase rounded-none transition-colors duration-state-change ease-state-change disabled:opacity-50 disabled:pointer-events-none';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-acid-lime text-on-acid-lime border border-acid-lime hover:bg-on-acid-lime-muted hover:border-on-acid-lime-muted active:opacity-90',
  secondary:
    'bg-transparent text-on-surface border border-transparent hover:text-acid-lime hover:border-outline',
  outline:
    'bg-background text-on-surface border border-outline hover:border-acid-lime hover:text-acid-lime',
  icon: 'w-10 h-10 bg-background text-on-surface border border-outline-variant hover:border-acid-lime hover:text-acid-lime',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'px-gutter-lg py-gutter-md text-label-lg',
  sm: 'px-gutter-md py-gutter-sm text-label-md',
};

export function getButtonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className = '',
): string {
  const sizeClass = variant === 'icon' ? '' : SIZE_CLASSES[size];
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`.trim();
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

/** Mechanical rectangular button primitive. */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses(variant, size, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

/** React Router link styled identically to Button. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={getButtonClasses(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

interface ExternalButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

/** External anchor styled identically to Button. */
export function ExternalButtonLink({
  variant = 'primary',
  size = 'md',
  className = '',
  rel = 'noopener noreferrer',
  target = '_blank',
  children,
  ...rest
}: ExternalButtonLinkProps) {
  return (
    <a
      target={target}
      rel={rel}
      className={getButtonClasses(variant, size, className)}
      {...rest}
    >
      {children}
    </a>
  );
}
