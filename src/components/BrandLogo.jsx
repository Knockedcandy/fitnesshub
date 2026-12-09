import Image from 'next/image';

export default function BrandLogo({ size = 56, priority = false, className = '' }) {
  return <Image
    src="/fitlifehub-logo.png"
    alt=""
    aria-hidden="true"
    width={size}
    height={size}
    sizes={`${size}px`}
    priority={priority}
    className={`brand-logo shrink-0 object-contain ${className}`}
  />;
}
