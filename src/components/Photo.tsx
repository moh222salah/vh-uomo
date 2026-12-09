import { photoSrc, photoSrcSet, type Photo } from '@/lib/imagery';

/**
 * A photograph rendered at a fixed aspect ratio so the layout never shifts while it
 * loads. Images below the fold load lazily; the one flagged priority loads with the page.
 */
export default function Photo({
  photo,
  alt,
  sizes,
  priority = false,
  className = '',
}: {
  photo: Photo;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={photoSrc(photo)}
      srcSet={photoSrcSet(photo)}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
