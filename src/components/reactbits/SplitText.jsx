import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

export default function SplitText({
  text = '',
  className = '',
  delay = 40,
  animationFrom = { opacity: 0, transform: 'translate3d(0,35px,0)' },
  animationTo = { opacity: 1, transform: 'translate3d(0,0,0)' },
  easing = [0.22, 1, 0.36, 1],
  threshold = 0.1,
  rootMargin = '-30px',
  textAlign = 'center',
  onLetterAnimationComplete,
}) {
  const words = text.split(' ').map((word) => word.split(''));
  const letters = text.split('');
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: threshold, margin: rootMargin });

  return (
    <span
      ref={ref}
      className={`inline-block overflow-hidden ${className}`}
      style={{ textAlign, whiteSpace: 'normal', wordWrap: 'break-word' }}
    >
      {words.map((word, wordIndex) => (
        <span key={wordIndex} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
          {word.map((letter, letterIndex) => {
            const index =
              words
                .slice(0, wordIndex)
                .reduce((acc, w) => acc + w.length, 0) + letterIndex;

            return (
              <motion.span
                key={index}
                initial={animationFrom}
                animate={isInView ? animationTo : animationFrom}
                transition={{
                  duration: 0.5,
                  delay: (index * delay) / 1000,
                  ease: easing,
                }}
                onAnimationComplete={
                  index === letters.length - 1 ? onLetterAnimationComplete : undefined
                }
                style={{ display: 'inline-block', willChange: 'transform, opacity' }}
              >
                {letter}
              </motion.span>
            );
          })}
          <span style={{ display: 'inline-block', width: '0.25em' }}>&nbsp;</span>
        </span>
      ))}
    </span>
  );
}
