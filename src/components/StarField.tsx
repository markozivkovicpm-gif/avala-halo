'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { useSiteConfig } from '@/contexts/SiteConfigContext';
import { BackgroundSettings } from '@/types/siteConfig';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  color: string;
  animationDelay: string;
  layer: number;
}

interface ShootingStar {
  id: number;
  startX: number;
  startY: number;
  angle: number;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function varyColor(baseColor: string, variance: number): string {
  const r = parseInt(baseColor.slice(1, 3), 16);
  const g = parseInt(baseColor.slice(3, 5), 16);
  const b = parseInt(baseColor.slice(5, 7), 16);
  
  const vary = (c: number) => {
    const delta = Math.floor((Math.random() - 0.5) * 2 * variance * 2.55);
    return Math.max(0, Math.min(255, c + delta));
  };
  
  const nr = vary(r);
  const ng = vary(g);
  const nb = vary(b);
  
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

function generateStars(settings: BackgroundSettings['stars']): Star[] {
  const stars: Star[] = [];
  const starsPerLayer = Math.floor(settings.count / settings.layers);
  
  for (let layer = 0; layer < settings.layers; layer++) {
    const layerMultiplier = (layer + 1) / settings.layers;
    
    for (let i = 0; i < starsPerLayer; i++) {
      // Size with randomness
      const baseSize = settings.minSize + (settings.maxSize - settings.minSize) * layerMultiplier;
      const sizeVariance = (settings.sizeRandomness / 100) * (settings.maxSize - settings.minSize);
      const size = Math.max(0.1, baseSize + (Math.random() - 0.5) * 2 * sizeVariance);
      
      // Color selection with randomness
      const baseColor = settings.colors[Math.floor(Math.random() * settings.colors.length)];
      const color = settings.colorRandomness > 0 ? varyColor(baseColor, settings.colorRandomness) : baseColor;
      
      // Opacity with randomness
      const opacityVariance = (settings.opacityRandomness / 100) * settings.opacity;
      const opacity = Math.max(0.1, Math.min(1, settings.opacity + (Math.random() - 0.5) * 2 * opacityVariance));
      
      stars.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size,
        opacity,
        color,
        animationDelay: `${Math.random() * settings.twinkle.speed}s`,
        layer,
      });
    }
  }
  
  return stars;
}

function createBoxShadow(stars: Star[], layer: number): string {
  return stars
    .filter(s => s.layer === layer)
    .map((star) => `${star.x}vw ${star.y}vh 0px ${star.size}px ${hexToRgba(star.color, star.opacity)}`)
    .join(', ');
}

const defaultStars: BackgroundSettings['stars'] = {
  enabled: true,
  count: 300,
  minSize: 0.5,
  maxSize: 2.5,
  sizeRandomness: 50,
  colors: ['#ffffff', '#aeeeff', '#00f0ff'],
  colorRandomness: 20,
  opacity: 0.8,
  opacityRandomness: 30,
  twinkle: {
    enabled: true,
    speed: 4,
    intensity: 50,
  },
  movement: {
    enabled: false,
    speed: 0.1,
    direction: 'up',
    parallax: true,
  },
  layers: 3,
};

const defaultShootingStars: BackgroundSettings['shootingStars'] = {
  enabled: true,
  frequency: 8,
  speed: 1,
  length: 150,
  color: '#ffffff',
  glowIntensity: 50,
  angle: 45,
  randomAngle: true,
};

export default function StarField() {
  const { config } = useSiteConfig();
  const [mounted, setMounted] = useState(false);
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);
  const shootingStarId = useRef(0);
  
  // Merge with defaults to handle missing properties from old configs
  const background = {
    ...config.background,
    stars: {
      ...defaultStars,
      ...config.background.stars,
      colors: config.background.stars?.colors?.length ? config.background.stars.colors : defaultStars.colors,
      twinkle: {
        ...defaultStars.twinkle,
        ...(config.background.stars?.twinkle || {}),
      },
      movement: {
        ...defaultStars.movement,
        ...(config.background.stars?.movement || {}),
      },
    },
    shootingStars: {
      ...defaultShootingStars,
      ...(config.background.shootingStars || {}),
    },
  };
  
  const stars = useMemo(() => {
    if (!background.stars.enabled) return [];
    return generateStars(background.stars);
  }, [background.stars]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Shooting stars
  useEffect(() => {
    if (!mounted || !background.shootingStars.enabled) return;

    const createShootingStar = () => {
      const id = ++shootingStarId.current;
      const angle = background.shootingStars.randomAngle 
        ? 15 + Math.random() * 60 
        : background.shootingStars.angle;
      
      setShootingStars(prev => [...prev, {
        id,
        startX: 20 + Math.random() * 60,
        startY: Math.random() * 40,
        angle,
      }]);

      // Remove after animation
      setTimeout(() => {
        setShootingStars(prev => prev.filter(s => s.id !== id));
      }, 1500);
    };

    // Initial delay
    const initialTimeout = setTimeout(createShootingStar, 2000);
    
    // Recurring interval
    const interval = setInterval(createShootingStar, background.shootingStars.frequency * 1000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [mounted, background.shootingStars]);

  if (!mounted) return null;

  const twinkleIntensity = background.stars.twinkle.intensity / 100;

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: -1 }}>
      {/* Cosmic gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(${background.gradient.angle}deg, ${background.gradient.topColor}, ${background.gradient.middleColor}, ${background.gradient.bottomColor})`,
        }}
      />

      {/* Nebula glow effects */}
      {background.nebula.enabled && (
        <>
          <div
            className="absolute w-[800px] h-[800px] rounded-full"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(background.nebula.color1, 0.15)} 0%, transparent 70%)`,
              opacity: background.nebula.opacity,
              top: '10%',
              left: '60%',
              transform: 'translate(-50%, -50%)',
              filter: `blur(${background.nebula.blur * 0.6}px)`,
            }}
          />
          <div
            className="absolute w-[600px] h-[600px] rounded-full"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(background.nebula.color2, 0.1)} 0%, transparent 70%)`,
              opacity: background.nebula.opacity,
              top: '70%',
              left: '20%',
              transform: 'translate(-50%, -50%)',
              filter: `blur(${background.nebula.blur * 0.8}px)`,
            }}
          />
        </>
      )}

      {/* Star layers */}
      {background.stars.enabled && Array.from({ length: background.stars.layers }).map((_, layer) => {
        const layerSpeed = background.stars.movement.parallax 
          ? (layer + 1) / background.stars.layers 
          : 1;
        
        // Calculate movement animation duration - higher speed = faster = shorter duration
        // Speed 0.1 = 500s per cycle (very slow), Speed 1 = 50s per cycle
        const movementDuration = 50 / (background.stars.movement.speed * layerSpeed);
        
        // Get movement animation name based on direction
        const getMovementAnimation = () => {
          if (!background.stars.movement.enabled) return undefined;
          const dir = background.stars.movement.direction;
          return `drift-${dir} ${movementDuration}s linear infinite`;
        };
        
        return (
          <div
            key={layer}
            className="absolute rounded-full"
            style={{
              width: '1px',
              height: '1px',
              boxShadow: createBoxShadow(stars, layer),
              animation: [
                background.stars.twinkle.enabled 
                  ? `twinkle ${background.stars.twinkle.speed * (1 + layer * 0.3)}s ease-in-out infinite`
                  : undefined,
                getMovementAnimation(),
              ].filter(Boolean).join(', ') || undefined,
              opacity: background.stars.twinkle.enabled ? undefined : 1,
            }}
          />
        );
      })}

      {/* Shooting stars */}
      {shootingStars.map((star) => (
        <div
          key={star.id}
          className="absolute animate-shooting-star"
          style={{
            left: `${star.startX}%`,
            top: `${star.startY}%`,
            width: `${background.shootingStars.length}px`,
            height: '2px',
            background: `linear-gradient(90deg, transparent, ${background.shootingStars.color}, ${hexToRgba(background.shootingStars.color, 0)})`,
            transform: `rotate(${star.angle}deg)`,
            boxShadow: background.shootingStars.glowIntensity > 0 
              ? `0 0 ${background.shootingStars.glowIntensity / 10}px ${hexToRgba(background.shootingStars.color, 0.8)}`
              : undefined,
            animationDuration: `${1.5 / background.shootingStars.speed}s`,
          }}
        />
      ))}

      {/* Twinkle keyframes */}
      <style jsx>{`
        @keyframes twinkle {
          0%, 100% { opacity: 1; }
          50% { opacity: ${1 - twinkleIntensity * 0.7}; }
        }
        @keyframes drift-up {
          0% { transform: translateY(0); }
          100% { transform: translateY(-20px); }
        }
        @keyframes drift-down {
          0% { transform: translateY(0); }
          100% { transform: translateY(20px); }
        }
        @keyframes drift-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-20px); }
        }
        @keyframes drift-right {
          0% { transform: translateX(0); }
          100% { transform: translateX(20px); }
        }
        @keyframes drift-random {
          0% { transform: translate(0, 0); }
          25% { transform: translate(10px, -5px); }
          50% { transform: translate(-5px, 10px); }
          75% { transform: translate(-10px, -10px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes shooting-star {
          0% { 
            opacity: 0;
            transform: translateX(-100px) rotate(${background.shootingStars.angle}deg);
          }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { 
            opacity: 0;
            transform: translateX(${background.shootingStars.length + 200}px) rotate(${background.shootingStars.angle}deg);
          }
        }
        .animate-shooting-star {
          animation: shooting-star ${1.5 / background.shootingStars.speed}s linear forwards;
        }
      `}</style>
    </div>
  );
}
