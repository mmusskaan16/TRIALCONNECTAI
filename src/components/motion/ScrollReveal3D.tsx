import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';

interface ScrollReveal3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function ScrollReveal3D({ children, className = '', delay = 0 }: ScrollReveal3DProps) {
  const { prefersReducedMotion } = useMotionPreferences();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotateX: 4 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
