import { photoSrc, photoSrcSet, type Photo } from '@/lib/imagery';

/**
 * A photograph rendered at a fixed aspect ratio so the layout never shifts while it
 * loads. Images below the fold load lazily; the one flagged priority loads with the page.
 *
 * The smallest file is painted underneath the photograph, blurred. A card whose
 * photograph has not arrived yet therefore shows the cloth it is about, never the
 * empty rectangle the protocol bans (04-z).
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
    <>
      <span
        aria-hidden="true"
        className="absolute inset-0 block scale-110 bg-cover bg-center opacity-70 blur-xl"
        style={{ backgroundImage: `url("${photoSrc(photo)}")` }}
      />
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
        className={`relative h-full w-full object-cover ${className}`}
      />
    </>
  );
}
