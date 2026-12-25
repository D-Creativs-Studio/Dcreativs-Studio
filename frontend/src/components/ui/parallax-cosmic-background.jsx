import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { pauseOffscreen } from '@/components/utils/pauseOffscreen';

/**
 * CosmicParallaxBg
 * A cosmic hero background featuring:
 *  • Starfield + Earth atmosphere glow
 *  • Large static D'Creativs wordmark spanning almost the full screen width
 */
const CosmicParallaxBg = ({
  head,
  loop = true,
  className = '',
}) => {
  const [smallStars, setSmallStars] = useState('');
  const [mediumStars, setMediumStars] = useState('');
  const [bigStars, setBigStars] = useState('');

  /** Generate CSS box-shadow string for realistic starfield */
  const generateStarBoxShadow = (count) => {
    const shadows = [];
    for (let i = 0; i < count; i++) {
      const x = Math.floor(Math.random() * 2000);
      const y = Math.floor(Math.random() * 2000);
      shadows.push(`${x}px ${y}px #FFF`);
    }
    return shadows.join(', ');
  };

  // A thousand star shadows are costly to paint, so they are drawn once the footer is close
  const containerRef = useRef(null);
  const isNear = useInView(containerRef, { once: true, margin: '600px 0px' });

  useEffect(() => pauseOffscreen(containerRef.current), []);

  useEffect(() => {
    if (!isNear) return;
    setSmallStars(generateStarBoxShadow(700));
    setMediumStars(generateStarBoxShadow(200));
    setBigStars(generateStarBoxShadow(100));

    document.documentElement.style.setProperty(
      '--animation-iteration',
      loop ? 'infinite' : '1'
    );
  }, [loop, isNear]);

  return (
    <div ref={containerRef} className={`cosmic-parallax-container ${className}`}>
      {/* ── Top gradient blend overlay ── */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#000422] via-[#000422]/80 to-transparent z-20 pointer-events-none" />

      {/* Starfield layers */}
      <div
        id="stars"
        style={{ boxShadow: smallStars }}
        className="cosmic-stars"
      />
      <div
        id="stars2"
        style={{ boxShadow: mediumStars }}
        className="cosmic-stars-medium"
      />
      <div
        id="stars3"
        style={{ boxShadow: bigStars }}
        className="cosmic-stars-large"
      />

      {/* Horizon glow + Planet curve */}
      <div id="horizon">
        <div className="glow" />
      </div>
      <div id="earth" />

      {/* Main Title - Responsive header */}
      <div className="w-full absolute sm:relative top-[22%] sm:top-auto left-0 right-0 z-30 pointer-events-auto flex justify-center px-3 sm:px-0 sm:pb-8">
        <h2 id="title" className="select-none leading-none text-center">
          {head}
        </h2>
      </div>
    </div>
  );
};

export { CosmicParallaxBg };
