import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const defaultCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+';

export default function DecryptedText({
  text = '',
  speed = 40,
  maxIterations = 12,
  characters = defaultCharacters,
  className = '',
  parentClassName = '',
  animateOn = 'view', // 'view' or 'hover'
  revealDirection = 'start', // 'start' or 'end' or 'center'
  sequential = true,
}) {
  const [displayText, setDisplayText] = useState(text);
  const [isHovering, setIsHovering] = useState(false);
  const [isScrambling, setIsScrambling] = useState(false);
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });

  useEffect(() => {
    let interval;
    let currentIteration = 0;

    const shouldAnimate =
      (animateOn === 'view' && isInView) || (animateOn === 'hover' && isHovering);

    if (shouldAnimate && !isScrambling) {
      setIsScrambling(true);
      interval = setInterval(() => {
        setDisplayText((prevText) =>
          text
            .split('')
            .map((char, index) => {
              if (char === ' ') return ' ';
              if (currentIteration >= maxIterations) return char;

              if (sequential) {
                if (index < Math.floor((currentIteration / maxIterations) * text.length)) {
                  return char;
                }
              }

              return characters[Math.floor(Math.random() * characters.length)];
            })
            .join('')
        );

        currentIteration++;
        if (currentIteration > maxIterations) {
          clearInterval(interval);
          setIsScrambling(false);
          setDisplayText(text);
        }
      }, speed);
    }

    return () => clearInterval(interval);
  }, [isInView, isHovering, text, speed, maxIterations, characters, animateOn, sequential]);

  return (
    <span
      ref={containerRef}
      className={`inline-block whitespace-nowrap ${parentClassName}`}
      onMouseEnter={() => animateOn === 'hover' && setIsHovering(true)}
      onMouseLeave={() => animateOn === 'hover' && setIsHovering(false)}
    >
      <span className={className}>{displayText}</span>
    </span>
  );
}
