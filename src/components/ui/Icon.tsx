import type { SVGProps } from 'react';

export type IconName =
  | 'menu'
  | 'close'
  | 'terminal'
  | 'arrow_forward'
  | 'arrow_back'
  | 'north_east'
  | 'mail'
  | 'content_copy'
  | 'search'
  | 'expand_more'
  | 'description';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

const ICON_PATHS: Record<IconName, string> = {
  menu: 'M3 6h18v2H3V6Zm0 5h18v2H3v-2Zm0 5h18v2H3v-2Z',
  close:
    'M18.3 5.71 12 12l6.3 6.29-1.41 1.42L10.59 13.4 4.29 19.71 2.88 18.3 9.17 12 2.88 5.71 4.29 4.3l6.3 6.3 6.3-6.3 1.41 1.41Z',
  terminal:
    'M3 4h18v16H3V4Zm2 4v10h14V8H5Zm2.5 2.5L11 13l-3.5 2.5 1.1 1.5L13.8 13l-5.2-4-1.1 1.5ZM13 15h4v2h-4v-2Z',
  arrow_forward:
    'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8Z',
  arrow_back:
    'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2Z',
  north_east: 'M9 5v2h6.59L4 18.59 5.41 20 17 8.41V15h2V5H9Z',
  mail: 'M3 5h18v14H3V5Zm2 3.2V17h14V8.2l-7 4.4-7-4.4Zm1.4-1.2L12 10.5 17.6 7H6.4Z',
  content_copy:
    'M16 1H4v14h2V3h10V1Zm3 4H8v18h11V5Zm-2 16H10V7h7v14Z',
  search:
    'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.49 4.49 0 0 1 9.5 14Z',
  expand_more: 'M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6-1.41-1.41Z',
  description:
    'M14 2H6v20h12V8l-4-6Zm2 18H8V4h5v5h5v11Zm-2-8H10v2h4v-2Zm0 4H10v2h4v-2Z',
};

/** Crisp geometric inline SVG icon replacing external font icon dependencies. */
export function Icon({ name, size = 18, className = '', ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`inline-block shrink-0 align-middle ${className}`.trim()}
      {...rest}
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
