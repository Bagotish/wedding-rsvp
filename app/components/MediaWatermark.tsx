import Image from 'next/image';

export function MediaWatermark({ compact = false, tone = 'light', className = '', positionClass }: {
  compact?: boolean;
  tone?: 'dark' | 'light';
  className?: string;
  positionClass?: string;
}) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute z-20 max-w-[18%] ${positionClass ?? 'bottom-[min(3%,0.75rem)] right-[min(3%,0.75rem)]'} ${className}`}>
      <Image
        src="/image/93.png"
        alt=""
        width={833}
        height={637}
        sizes={compact ? '24px' : '52px'}
        className={`h-auto opacity-70 ${compact ? 'w-6' : 'w-12'} ${tone === 'light' ? 'brightness-0 invert drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]' : 'drop-shadow-[0_1px_2px_rgba(255,255,255,0.7)]'}`}
      />
    </span>
  );
}
