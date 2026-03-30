import React, { useRef, useEffect } from 'react';

interface ModuleCardProps {
  icon: React.ElementType;
  title: string;
  drift?: string;
  children: React.ReactNode;
  id?: string;
  className?: string;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ icon: Icon, title, drift = "0.03", children, id, className = "" }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!cardRef.current) return;
      const { clientX, clientY } = e;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const factor = parseFloat(drift) * 0.5; // Tone down the effect
      
      const moveX = (clientX - centerX) * factor;
      const moveY = (clientY - centerY) * factor;
      const rotateX = (clientY - centerY) * factor * -0.2; // Subtler rotation
      const rotateY = (clientX - centerX) * factor * 0.2; // Subtler rotation
      
      cardRef.current.style.transform = `translate(${moveX}px, ${moveY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [drift]);

  return (
    <div ref={cardRef} className={`module-card floating ${className}`} id={id}>
      <div className="card-header">
        <Icon size={20} />
        <h3>{title}</h3>
      </div>
      <div className="card-content">
        {children}
      </div>
    </div>
  );
};

export default ModuleCard;
