'use client';

import { useEffect, useState } from 'react';
import { useSiteConfig } from '@/contexts/SiteConfigContext';

// Helper to convert hex to rgba
function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function StarBackground() {
  const [mounted, setMounted] = useState(false);
  const { config } = useSiteConfig();

  // Default values
  const defaultGradient = {
    topColor: '#1a103c',
    middleColor: '#0a0a1f', 
    bottomColor: '#050510',
    angle: 180,
  };

  const defaultTwinkle = {
    enabled: true,
    speed: 12,
    intensity: 70,
  };

  const defaultStars = {
    enabled: true,
    count: 300,
    opacity: 0.8,
  };

  const defaultNebula = {
    enabled: true,
    color1: '#00f0ff',
    color2: '#eebc51',
    opacity: 0.3,
    blur: 80,
  };

  // Merge with config
  const background = {
    gradient: {
      ...defaultGradient,
      ...config.background?.gradient,
    },
    stars: {
      ...defaultStars,
      ...config.background?.stars,
      twinkle: {
        ...defaultTwinkle,
        ...config.background?.stars?.twinkle,
      },
    },
    nebula: {
      ...defaultNebula,
      ...config.background?.nebula,
    },
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Calculate twinkle animation values from config
  const twinkleSpeed = background.stars.twinkle.speed;
  const twinkleIntensity = background.stars.twinkle.intensity / 100;
  const minOpacity = Math.max(0.1, 1 - twinkleIntensity * 0.7);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: -1 }}>
      {/* Cosmic gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${background.gradient.topColor} 0%, ${background.gradient.bottomColor} 80%)`,
        }}
      />

      {/* Nebula layers */}
      {background.nebula.enabled && (
        <>
          <div
            className="nebula-layer"
            style={{
              width: '600px',
              height: '600px',
              background: `radial-gradient(circle, ${hexToRgba(background.nebula.color1, 0.15)} 0%, transparent 70%)`,
              top: '10%',
              left: '60%',
              opacity: background.nebula.opacity,
              filter: `blur(${background.nebula.blur}px)`,
            }}
          />
          <div
            className="nebula-layer"
            style={{
              width: '500px',
              height: '500px',
              background: `radial-gradient(circle, ${hexToRgba(background.nebula.color2, 0.1)} 0%, transparent 70%)`,
              top: '60%',
              left: '20%',
              opacity: background.nebula.opacity,
              filter: `blur(${background.nebula.blur}px)`,
              animationDelay: '-15s',
            }}
          />
          <div
            className="nebula-layer"
            style={{
              width: '400px',
              height: '400px',
              background: `radial-gradient(circle, ${hexToRgba(background.nebula.color1, 0.08)} 0%, transparent 70%)`,
              top: '30%',
              left: '80%',
              opacity: background.nebula.opacity * 0.8,
              filter: `blur(${background.nebula.blur}px)`,
              animationDelay: '-10s',
            }}
          />
        </>
      )}

      {/* Stars layers */}
      {background.stars.enabled && (
        <>
          {/* Stars - Small layer */}
          <div 
            className="stars-small" 
            style={{ 
              opacity: background.stars.opacity,
              animationDuration: `${twinkleSpeed}s`,
            }} 
          />

          {/* Stars - Medium layer */}
          <div 
            className="stars-medium"
            style={{ 
              animationDuration: `${twinkleSpeed * 1.5}s`,
            }} 
          />

          {/* Stars - Large layer */}
          <div 
            className="stars-large"
            style={{ 
              animationDuration: `${twinkleSpeed * 2}s`,
            }} 
          />
        </>
      )}

      {/* CSS Animations and Star Styles */}
      <style jsx>{`
        @keyframes twinkle {
          0%, 100% { opacity: ${minOpacity}; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.1); }
        }

        @keyframes floatNebula {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, 20px) scale(1.1); }
        }

        .stars-small {
          width: 1px;
          height: 1px;
          background: transparent;
          border-radius: 50%;
          position: absolute;
          animation: twinkle ${twinkleSpeed}s infinite ease-in-out;
          box-shadow: 
            2vw 5vh #fff, 15vw 12vh #fff, 28vw 2vh #fff, 42vw 18vh #fff, 55vw 8vh #fff, 68vw 25vh #fff, 82vw 5vh #fff, 95vw 15vh #fff,
            5vw 35vh #fff, 18vw 42vh #fff, 32vw 38vh #fff, 45vw 45vh #fff, 58vw 32vh #fff, 72vw 48vh #fff, 85vw 35vh #fff, 98vw 42vh #fff,
            3vw 65vh #fff, 12vw 72vh #fff, 25vw 68vh #fff, 38vw 75vh #fff, 52vw 62vh #fff, 65vw 78vh #fff, 78vw 65vh #fff, 92vw 72vh #fff,
            10vw 20vh #fff, 24vw 30vh #fff, 36vw 10vh #fff, 49vw 25vh #fff, 63vw 15vh #fff, 76vw 30vh #fff, 89vw 10vh #fff;
        }

        .stars-medium {
          width: 2px;
          height: 2px;
          background: transparent;
          border-radius: 50%;
          position: absolute;
          animation: twinkle ${twinkleSpeed * 1.5}s infinite ease-in-out 1s;
          box-shadow: 
            15vw 15vh #aeeeff, 45vw 45vh #fff, 75vw 75vh #eebc51, 
            25vw 85vh #fff, 65vw 25vh #aeeeff, 85vw 55vh #fff,
            5vw 5vh #fff, 95vw 95vh #aeeeff, 50vw 50vh #eebc51,
            30vw 10vh #fff, 10vw 30vh #fff, 70vw 90vh #fff;
        }

        .stars-large {
          width: 3px;
          height: 3px;
          background: transparent;
          border-radius: 50%;
          position: absolute;
          filter: blur(1px);
          animation: twinkle ${twinkleSpeed * 2}s infinite ease-in-out 2s;
          box-shadow: 
            10vw 80vh #fff, 80vw 10vh #aeeeff, 40vw 40vh #fff,
            20vw 90vh #eebc51, 90vw 20vh #fff, 60vw 60vh #aeeeff;
        }

        .nebula-layer {
          position: absolute;
          border-radius: 50%;
          animation: floatNebula 30s infinite alternate ease-in-out;
        }
      `}</style>
    </div>
  );
}
