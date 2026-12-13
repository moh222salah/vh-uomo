import { maisonSrc, maisonSrcSet, type MaisonImage } from '@/lib/maison';

/**
 * One art-directed render of the maison, at a fixed aspect so nothing shifts while it loads.
 * The file is 16:9; `object-cover` crops it to whatever frame the caller gives it.
 */
export default function MaisonPicture({
  image,
  locale,
  sizes,
  priority = false,
  className = '',
}: {
  image: MaisonImage;
  locale: 'en' | 'ar';
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={maisonSrc(image)}
      srcSet={maisonSrcSet(image)}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={image.alt[locale]}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
