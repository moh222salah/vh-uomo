/** The picture behind the headline: the studio room. */
export default function HeroBackdrop() {
  return (
    <div className="maison-hero" aria-hidden>
      <img
        className="hero-room"
        src="/studio/room-1344.webp"
        srcSet="/studio/room-960.webp 960w, /studio/room-1344.webp 1344w"
        sizes="(min-width: 768px) 100vw, 200vw"
        width={1344}
        height={756}
        fetchPriority="high"
        alt=""
      />
      <div className="maison-hero-vignette" />
    </div>
  );
}
