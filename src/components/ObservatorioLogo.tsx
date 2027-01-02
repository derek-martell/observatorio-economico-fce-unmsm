import { useId, type CSSProperties } from 'react';

export interface ObservatorioLogoProps {
  size?: number;
  className?: string;
  variant?: 'default' | 'compact';
  showStar?: boolean;
  ariaHidden?: boolean;
  style?: CSSProperties;
}

export function ObservatorioLogo({
  size = 48,
  className,
  variant = 'default',
  showStar = true,
  ariaHidden = true,
  style,
}: ObservatorioLogoProps) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  if (variant === 'compact') {
    const favMaskId = `oe-fav-${safeId}`;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className={className}
        style={style}
        role={ariaHidden ? undefined : 'img'}
        aria-label={ariaHidden ? undefined : 'Observatorio Económico FCE-UNMSM'}
        aria-hidden={ariaHidden || undefined}
        shapeRendering="geometricPrecision"
      >
        <defs>
          <mask id={favMaskId}>
            <rect x="0" y="0" width="100" height="100" fill="white" />
            <path d="M 38 35 Q 48 48 50 75 L 62 75 Q 59 46 46 33 Z" fill="black" />
            <g transform="translate(52, 53) rotate(-44)">
              <rect x="-10" y="-9.5" width="32" height="19" rx="2" fill="black" />
            </g>
          </mask>
        </defs>
        <rect x="0" y="0" width="100" height="100" rx="22" fill="#5C1422" />
        <path
          d="M 15 74 C 15 47 28 36 42 36 C 56 36 69 47 69 74 Z"
          fill="#F7F6F3"
          mask={`url(#${favMaskId})`}
        />
        <g transform="translate(52, 53) rotate(-44)">
          <rect x="-6" y="-6.2" width="24" height="12.4" rx="2.5" fill="#F7F6F3" />
        </g>
        <rect x="13" y="79" width="74" height="7.5" rx="3.75" fill="#F7F6F3" />
      </svg>
    );
  }

  const domeMaskId = `oe-md-${safeId}`;
  const scopeMaskId = `oe-ms-${safeId}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      style={style}
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : 'Observatorio Económico FCE-UNMSM'}
      aria-hidden={ariaHidden || undefined}
      shapeRendering="geometricPrecision"
    >
      <defs>
        <mask id={domeMaskId}>
          <rect x="0" y="0" width="200" height="200" fill="white" />
          <path d="M 74 79 Q 95 97 99 145 L 119 145 Q 115 95 88 76 Z" fill="black" />
          <g transform="translate(102, 108) rotate(-44)">
            <rect x="-13" y="-8.8" width="15" height="17.6" rx="1" fill="black" />
            <rect x="1.5" y="-12.6" width="38" height="25.2" rx="2" fill="black" />
          </g>
        </mask>
        <mask id={scopeMaskId}>
          <rect x="0" y="0" width="200" height="200" fill="white" />
          <g transform="translate(102, 108) rotate(-44)">
            <rect x="-0.2" y="-13" width="3.4" height="26" fill="black" />
            <ellipse cx="32.2" cy="0" rx="3.4" ry="7.1" fill="black" />
          </g>
        </mask>
      </defs>
      <rect x="4" y="4" width="192" height="192" rx="32" fill="#5C1422" />
      <rect x="24" y="147.5" width="152" height="9" rx="4.5" fill="#F7F6F3" />
      <path
        d="M 30 142 C 30 100 55 80 83 80 C 111 80 136 100 136 142 Z"
        fill="#F7F6F3"
        mask={`url(#${domeMaskId})`}
      />
      <g mask={`url(#${scopeMaskId})`}>
        <g transform="translate(102, 108) rotate(-44)">
          <rect x="-12" y="-5.2" width="12.8" height="10.4" rx="1" fill="#F7F6F3" />
          <path
            d="M 3.2 -8.6 L 32.2 -9.4 A 4.8 9.4 0 0 1 32.2 9.4 L 3.2 8.6 Z"
            fill="#F7F6F3"
          />
        </g>
      </g>
      {showStar && (
        <path
          d="M 156 37.5 L 159.2 45.8 L 167.5 49 L 159.2 52.2 L 156 60.5 L 152.8 52.2 L 144.5 49 L 152.8 45.8 Z"
          fill="#8CD1D4"
        />
      )}
    </svg>
  );
}
