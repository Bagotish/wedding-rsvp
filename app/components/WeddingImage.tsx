'use client';

import Image, { type ImageProps } from 'next/image';
import { motion } from 'framer-motion';

export const IMAGE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '/image/1.png': { width: 603, height: 465 },
  '/image/2.png': { width: 375, height: 256 },
  '/image/3.png': { width: 447, height: 349 },
  '/image/4.png': { width: 271, height: 280 },
  '/image/5.png': { width: 339, height: 295 },
  '/image/6.png': { width: 139, height: 146 },
  '/image/7.png': { width: 402, height: 444 },
  '/image/8.png': { width: 1117, height: 944 },
  '/image/9.png': { width: 2177, height: 480 },
  '/image/10.png': { width: 1488, height: 719 },
  '/image/11.png': { width: 379, height: 384 },
  '/image/12.png': { width: 209, height: 197 },
  '/image/16.png': { width: 264, height: 240 },
  '/image/19.png': { width: 1152, height: 921 },
  '/image/20.png': { width: 110, height: 160 },
  '/image/21.png': { width: 1080, height: 709 },
  '/image/29.png': { width: 627, height: 323 },
  '/image/35.png': { width: 992, height: 1083 },
  '/image/38.png': { width: 158, height: 179 },
  '/image/42.png': { width: 179, height: 182 },
  '/image/45.png': { width: 1429, height: 736 },
  '/image/48.png': { width: 1536, height: 1024 },
  '/image/49.png': { width: 1536, height: 1024 },
  '/image/52.png': { width: 496, height: 421 },
  '/image/54.png': { width: 1080, height: 1350 },
  '/image/56.png': { width: 487, height: 278 },
  '/image/60.png': { width: 321, height: 327 },
  '/image/61.png': { width: 254, height: 257 },
  '/image/62.png': { width: 1041, height: 985 },
  '/image/63.png': { width: 715, height: 805 },
  '/image/64.png': { width: 479, height: 537 },
  '/image/65.png': { width: 1080, height: 1920 },
  '/image/74.png': { width: 461, height: 227 },
  '/image/75.png': { width: 381, height: 231 },
  '/image/76.png': { width: 409, height: 259 },
  '/image/77.png': { width: 418, height: 217 },
  '/image/78.png': { width: 760, height: 231 },
  '/image/79.png': { width: 490, height: 202 },
  '/image/82.png': { width: 842, height: 1279 },
  '/image/85.png': { width: 912, height: 1169 },
  '/image/86.png': { width: 992, height: 246 },
  '/image/87.png': { width: 912, height: 1169 },
  '/image/88.png': { width: 961, height: 805 },
  '/image/89.png': { width: 1015, height: 863 },
  '/image/90.png': { width: 954, height: 827 },
  '/image/91.png': { width: 829, height: 1155 },
  '/image/92.png': { width: 898, height: 1239 },
  '/image/93.png': { width: 833, height: 637 },
  '/image/94.png': { width: 773, height: 1176 },
  '/image/95.png': { width: 774, height: 1170 },
  '/image/96.png': { width: 874, height: 1326 },
  '/image/97.png': { width: 882, height: 1335 },
};

const FramerImage = motion.create(Image);

type MotionWeddingImageProps = Omit<React.ComponentProps<typeof FramerImage>, 'width' | 'height' | 'alt'> & {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

export function MotionWeddingImage({
  src,
  alt = '',
  width,
  height,
  sizes = '(max-width: 768px) 90vw, 450px',
  ...rest
}: MotionWeddingImageProps) {
  const dims = IMAGE_DIMENSIONS[src] ?? { width: 800, height: 800 };
  return (
    <FramerImage
      src={src}
      alt={alt}
      width={width ?? dims.width}
      height={height ?? dims.height}
      sizes={sizes}
      {...rest}
    />
  );
}

type WeddingImageProps = Omit<ImageProps, 'width' | 'height' | 'alt'> & {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

export function WeddingImage({
  src,
  alt = '',
  width,
  height,
  sizes = '(max-width: 768px) 90vw, 450px',
  ...rest
}: WeddingImageProps) {
  const dims = IMAGE_DIMENSIONS[src] ?? { width: 800, height: 800 };
  return (
    <Image
      src={src}
      alt={alt}
      width={width ?? dims.width}
      height={height ?? dims.height}
      sizes={sizes}
      {...rest}
    />
  );
}
