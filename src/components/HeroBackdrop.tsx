/** Studio cut-outs that travel round the ring, in order. */
const SUITS = ['velvet', 'ivory', 'midnight', 'burgundy', 'royal', 'camel', 'emerald', 'check'];
const TURN_SECONDS = 48;

/**
 * The picture behind the headline: the studio room, with a ring of suits on their forms
 * turning a full circle in front of it. CSS only; it holds still under reduced motion.
 */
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
      <div className="hero-ring">
        {SUITS.map((id, i) => (
          <div key={id} className="hero-ring-item" style={{ animationDelay: `${(-i * TURN_SECONDS) / SUITS.length}s` }}>
            <img src={`/studio/cut/${id}.webp`} width={540} height={720} alt="" style={{ animationDelay: `${(-i * TURN_SECONDS) / SUITS.length}s` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
