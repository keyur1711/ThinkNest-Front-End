import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export default function AnimatedContent({
  children,
  distance = 30,
  direction = 'vertical', // 'vertical' or 'horizontal'
  reverse = false,
  config = { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.1,
  delay = 0,
  className = '',
  ...props
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: threshold });

  const directions = {
    vertical: 'Y',
    horizontal: 'X',
  };

  const transformProperty = `translate${directions[direction]}`;
  const transformValue = reverse ? -distance : distance;

  return (
    <motion.div
      ref={ref}
      initial={{
        [transformProperty]: transformValue,
        opacity: animateOpacity ? initialOpacity : 1,
        scale: scale !== 1 ? scale : 1,
      }}
      animate={
        inView
          ? {
              [transformProperty]: 0,
              opacity: 1,
              scale: 1,
            }
          : {}
      }
      transition={{
        duration: config.duration,
        ease: config.ease,
        delay,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
