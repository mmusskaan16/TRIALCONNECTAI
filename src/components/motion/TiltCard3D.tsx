import { useRef, type ReactNode } from 'react';
import { useMotionPreferences } from '../../hooks/useMotionPreferences';

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltCard3D({ children, className = '', maxTilt = 6 }: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { prefersReducedMotion, isMobile } = useMotionPreferences();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || isMobile || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - y) * maxTilt * 2;

    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-card-3d transition-shadow duration-200 hover:shadow-lg hover:shadow-slate-900/5 ${className}`}
    >
      {children}
    </div>
  );
}
