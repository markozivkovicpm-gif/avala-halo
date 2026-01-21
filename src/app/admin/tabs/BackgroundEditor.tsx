'use client';

import { useState, useEffect } from 'react';
import { SiteConfig, BackgroundSettings } from '@/types/siteConfig';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

const defaultBackground: BackgroundSettings = {
  gradient: {
    topColor: '#1a103c',
    middleColor: '#0a0a1f',
    bottomColor: '#050510',
    angle: 180,
  },
  stars: {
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
      speed: 12,
      intensity: 70,
    },
    movement: {
      enabled: false,
      speed: 0.1,
      direction: 'up',
      parallax: true,
    },
    layers: 3,
  },
  shootingStars: {
    enabled: true,
    frequency: 8,
    speed: 1,
    length: 150,
    color: '#ffffff',
    glowIntensity: 50,
    angle: 45,
    randomAngle: true,
  },
  nebula: {
    enabled: true,
    color1: '#00f0ff',
    color2: '#eebc51',
    opacity: 0.3,
    blur: 80,
  },
};

function mergeWithDefaults(config: Partial<BackgroundSettings>): BackgroundSettings {
  return {
    gradient: { ...defaultBackground.gradient, ...config.gradient },
    stars: {
      ...defaultBackground.stars,
      ...config.stars,
      colors: config.stars?.colors?.length ? config.stars.colors : defaultBackground.stars.colors,
      twinkle: { ...defaultBackground.stars.twinkle, ...config.stars?.twinkle },
      movement: { ...defaultBackground.stars.movement, ...config.stars?.movement },
    },
    shootingStars: { ...defaultBackground.shootingStars, ...config.shootingStars },
    nebula: { ...defaultBackground.nebula, ...config.nebula },
  };
}

export default function BackgroundEditor({ config, onSave, saving }: Props) {
  const [background, setBackground] = useState<BackgroundSettings>(() => 
    mergeWithDefaults(config.background || {})
  );

  useEffect(() => {
    setBackground(mergeWithDefaults(config.background || {}));
  }, [config]);

  const handleGradientChange = (key: keyof BackgroundSettings['gradient'], value: string | number) => {
    setBackground({
      ...background,
      gradient: { ...background.gradient, [key]: value },
    });
  };

  const handleStarsChange = <K extends keyof BackgroundSettings['stars']>(
    key: K,
    value: BackgroundSettings['stars'][K]
  ) => {
    setBackground({
      ...background,
      stars: { ...background.stars, [key]: value },
    });
  };

  const handleTwinkleChange = (key: keyof BackgroundSettings['stars']['twinkle'], value: boolean | number) => {
    setBackground({
      ...background,
      stars: {
        ...background.stars,
        twinkle: { ...background.stars.twinkle, [key]: value },
      },
    });
  };

  const handleMovementChange = (key: keyof BackgroundSettings['stars']['movement'], value: boolean | number | string) => {
    setBackground({
      ...background,
      stars: {
        ...background.stars,
        movement: { ...background.stars.movement, [key]: value },
      },
    });
  };

  const handleShootingStarsChange = <K extends keyof BackgroundSettings['shootingStars']>(
    key: K,
    value: BackgroundSettings['shootingStars'][K]
  ) => {
    setBackground({
      ...background,
      shootingStars: { ...background.shootingStars, [key]: value },
    });
  };

  const handleNebulaChange = (key: keyof BackgroundSettings['nebula'], value: boolean | number | string) => {
    setBackground({
      ...background,
      nebula: { ...background.nebula, [key]: value },
    });
  };

  const handleColorChange = (index: number, value: string) => {
    const newColors = [...background.stars.colors];
    newColors[index] = value;
    handleStarsChange('colors', newColors);
  };

  const addColor = () => {
    if (background.stars.colors.length < 5) {
      handleStarsChange('colors', [...background.stars.colors, '#ffffff']);
    }
  };

  const removeColor = (index: number) => {
    if (background.stars.colors.length > 1) {
      handleStarsChange('colors', background.stars.colors.filter((_, i) => i !== index));
    }
  };

  const handleSave = () => {
    onSave({ background });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-2">Background Editor</h2>
        <p className="text-text-blue/60 text-sm">Customize the cosmic background effects</p>
      </div>

      {/* Gradient Settings */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Gradient</h3>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Top Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={background.gradient.topColor}
                onChange={(e) => handleGradientChange('topColor', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={background.gradient.topColor}
                onChange={(e) => handleGradientChange('topColor', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Middle Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={background.gradient.middleColor}
                onChange={(e) => handleGradientChange('middleColor', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={background.gradient.middleColor}
                onChange={(e) => handleGradientChange('middleColor', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Bottom Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={background.gradient.bottomColor}
                onChange={(e) => handleGradientChange('bottomColor', e.target.value)}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={background.gradient.bottomColor}
                onChange={(e) => handleGradientChange('bottomColor', e.target.value)}
                className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-text-blue/70 text-sm mb-2">
            Gradient Angle: {background.gradient.angle}°
          </label>
          <input
            type="range"
            min="0"
            max="360"
            value={background.gradient.angle}
            onChange={(e) => handleGradientChange('angle', parseInt(e.target.value))}
            className="w-full accent-halo-cyan"
          />
        </div>

        {/* Gradient Preview */}
        <div 
          className="h-24 rounded-lg"
          style={{
            background: `linear-gradient(${background.gradient.angle}deg, ${background.gradient.topColor}, ${background.gradient.middleColor}, ${background.gradient.bottomColor})`
          }}
        />
      </div>

      {/* Stars Settings */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-cinzel text-lg text-halo-cyan">Stars</h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={background.stars.enabled}
              onChange={(e) => handleStarsChange('enabled', e.target.checked)}
              className="w-5 h-5 rounded accent-halo-cyan"
            />
            <span className="text-sm text-text-blue">Enabled</span>
          </label>
        </div>
        
        {background.stars.enabled && (
          <>
            {/* Basic Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-text-blue/70 text-sm mb-2">
                  Star Count: {background.stars.count}
                </label>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="10"
                  value={background.stars.count}
                  onChange={(e) => handleStarsChange('count', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
              
              <div>
                <label className="block text-text-blue/70 text-sm mb-2">
                  Layers (Depth): {background.stars.layers}
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={background.stars.layers}
                  onChange={(e) => handleStarsChange('layers', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
            </div>

            {/* Size Settings */}
            <div className="border-t border-white/5 pt-4">
              <h4 className="text-sm text-text-blue/80 font-medium mb-3">Size</h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-text-blue/70 text-xs mb-2">Min Size (px)</label>
                  <input
                    type="number"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={background.stars.minSize}
                    onChange={(e) => handleStarsChange('minSize', parseFloat(e.target.value))}
                    className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-blue/70 text-xs mb-2">Max Size (px)</label>
                  <input
                    type="number"
                    min="0.5"
                    max="6"
                    step="0.5"
                    value={background.stars.maxSize}
                    onChange={(e) => handleStarsChange('maxSize', parseFloat(e.target.value))}
                    className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-blue/70 text-xs mb-2">
                    Randomness: {background.stars.sizeRandomness}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={background.stars.sizeRandomness}
                    onChange={(e) => handleStarsChange('sizeRandomness', parseInt(e.target.value))}
                    className="w-full accent-halo-cyan"
                  />
                </div>
              </div>
            </div>

            {/* Colors */}
            <div className="border-t border-white/5 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm text-text-blue/80 font-medium">Colors</h4>
                {background.stars.colors.length < 5 && (
                  <button
                    onClick={addColor}
                    className="text-xs text-halo-cyan hover:underline"
                  >
                    + Add Color
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {background.stars.colors.map((color, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => handleColorChange(i, e.target.value)}
                      className="w-10 h-8 rounded cursor-pointer"
                    />
                    {background.stars.colors.length > 1 && (
                      <button
                        onClick={() => removeColor(i)}
                        className="text-red-400 hover:text-red-300 text-xs"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">
                  Color Randomness: {background.stars.colorRandomness}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={background.stars.colorRandomness}
                  onChange={(e) => handleStarsChange('colorRandomness', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
            </div>

            {/* Opacity */}
            <div className="border-t border-white/5 pt-4">
              <h4 className="text-sm text-text-blue/80 font-medium mb-3">Opacity</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-text-blue/70 text-xs mb-2">
                    Base Opacity: {Math.round(background.stars.opacity * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={background.stars.opacity}
                    onChange={(e) => handleStarsChange('opacity', parseFloat(e.target.value))}
                    className="w-full accent-halo-cyan"
                  />
                </div>
                <div>
                  <label className="block text-text-blue/70 text-xs mb-2">
                    Randomness: {background.stars.opacityRandomness}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={background.stars.opacityRandomness}
                    onChange={(e) => handleStarsChange('opacityRandomness', parseInt(e.target.value))}
                    className="w-full accent-halo-cyan"
                  />
                </div>
              </div>
            </div>

            {/* Twinkle Settings */}
            <div className="border-t border-white/5 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm text-text-blue/80 font-medium">Twinkle Effect</h4>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={background.stars.twinkle.enabled}
                    onChange={(e) => handleTwinkleChange('enabled', e.target.checked)}
                    className="w-4 h-4 rounded accent-halo-cyan"
                  />
                  <span className="text-xs text-text-blue">Enabled</span>
                </label>
              </div>
              {background.stars.twinkle.enabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-text-blue/70 text-xs mb-2">
                      Speed: {background.stars.twinkle.speed}s
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={background.stars.twinkle.speed}
                      onChange={(e) => handleTwinkleChange('speed', parseFloat(e.target.value))}
                      className="w-full accent-halo-cyan"
                    />
                  </div>
                  <div>
                    <label className="block text-text-blue/70 text-xs mb-2">
                      Intensity: {background.stars.twinkle.intensity}%
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={background.stars.twinkle.intensity}
                      onChange={(e) => handleTwinkleChange('intensity', parseInt(e.target.value))}
                      className="w-full accent-halo-cyan"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Movement Settings */}
            <div className="border-t border-white/5 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm text-text-blue/80 font-medium">Star Movement</h4>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={background.stars.movement.enabled}
                    onChange={(e) => handleMovementChange('enabled', e.target.checked)}
                    className="w-4 h-4 rounded accent-halo-cyan"
                  />
                  <span className="text-xs text-text-blue">Enabled</span>
                </label>
              </div>
              {background.stars.movement.enabled && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-text-blue/70 text-xs mb-2">Direction</label>
                      <select
                        value={background.stars.movement.direction}
                        onChange={(e) => handleMovementChange('direction', e.target.value)}
                        className="w-full bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                      >
                        <option value="up" className="bg-bg-deep">Up</option>
                        <option value="down" className="bg-bg-deep">Down</option>
                        <option value="left" className="bg-bg-deep">Left</option>
                        <option value="right" className="bg-bg-deep">Right</option>
                        <option value="random" className="bg-bg-deep">Random</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-text-blue/70 text-xs mb-2">
                        Speed: {background.stars.movement.speed}
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="3"
                        step="0.1"
                        value={background.stars.movement.speed}
                        onChange={(e) => handleMovementChange('speed', parseFloat(e.target.value))}
                        className="w-full accent-halo-cyan"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={background.stars.movement.parallax}
                      onChange={(e) => handleMovementChange('parallax', e.target.checked)}
                      className="w-4 h-4 rounded accent-halo-cyan"
                    />
                    <span className="text-xs text-text-blue">Parallax Effect (different speeds per layer)</span>
                  </label>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Shooting Stars */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-cinzel text-lg text-halo-cyan">Shooting Stars</h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={background.shootingStars.enabled}
              onChange={(e) => handleShootingStarsChange('enabled', e.target.checked)}
              className="w-5 h-5 rounded accent-halo-cyan"
            />
            <span className="text-sm text-text-blue">Enabled</span>
          </label>
        </div>
        
        {background.shootingStars.enabled && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">
                  Frequency: every {background.shootingStars.frequency}s
                </label>
                <input
                  type="range"
                  min="3"
                  max="30"
                  value={background.shootingStars.frequency}
                  onChange={(e) => handleShootingStarsChange('frequency', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">
                  Speed: {background.shootingStars.speed}
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.5"
                  value={background.shootingStars.speed}
                  onChange={(e) => handleShootingStarsChange('speed', parseFloat(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">
                  Trail Length: {background.shootingStars.length}px
                </label>
                <input
                  type="range"
                  min="50"
                  max="300"
                  step="10"
                  value={background.shootingStars.length}
                  onChange={(e) => handleShootingStarsChange('length', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">
                  Glow: {background.shootingStars.glowIntensity}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={background.shootingStars.glowIntensity}
                  onChange={(e) => handleShootingStarsChange('glowIntensity', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">Color</label>
                <input
                  type="color"
                  value={background.shootingStars.color}
                  onChange={(e) => handleShootingStarsChange('color', e.target.value)}
                  className="w-full h-10 rounded cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-text-blue/70 text-xs mb-2">
                  Angle: {background.shootingStars.angle}°
                </label>
                <input
                  type="range"
                  min="15"
                  max="75"
                  value={background.shootingStars.angle}
                  onChange={(e) => handleShootingStarsChange('angle', parseInt(e.target.value))}
                  className="w-full accent-halo-cyan"
                  disabled={background.shootingStars.randomAngle}
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={background.shootingStars.randomAngle}
                    onChange={(e) => handleShootingStarsChange('randomAngle', e.target.checked)}
                    className="w-4 h-4 rounded accent-halo-cyan"
                  />
                  <span className="text-xs text-text-blue">Random Angle</span>
                </label>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Nebula Settings */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-cinzel text-lg text-halo-cyan">Nebula Effect</h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={background.nebula.enabled}
              onChange={(e) => handleNebulaChange('enabled', e.target.checked)}
              className="w-5 h-5 rounded accent-halo-cyan"
            />
            <span className="text-sm text-text-blue">Enabled</span>
          </label>
        </div>
        
        {background.nebula.enabled && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-text-blue/70 text-sm mb-2">Primary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={background.nebula.color1}
                    onChange={(e) => handleNebulaChange('color1', e.target.value)}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={background.nebula.color1}
                    onChange={(e) => handleNebulaChange('color1', e.target.value)}
                    className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-text-blue/70 text-sm mb-2">Secondary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={background.nebula.color2}
                    onChange={(e) => handleNebulaChange('color2', e.target.value)}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={background.nebula.color2}
                    onChange={(e) => handleNebulaChange('color2', e.target.value)}
                    className="flex-1 bg-transparent border border-white/20 rounded px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
                  />
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-text-blue/70 text-sm mb-2">
                Opacity: {Math.round(background.nebula.opacity * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={background.nebula.opacity}
                onChange={(e) => handleNebulaChange('opacity', parseFloat(e.target.value))}
                className="w-full accent-halo-cyan"
              />
            </div>
            
            <div>
              <label className="block text-text-blue/70 text-sm mb-2">
                Blur: {background.nebula.blur}px
              </label>
              <input
                type="range"
                min="50"
                max="200"
                step="10"
                value={background.nebula.blur}
                onChange={(e) => handleNebulaChange('blur', parseInt(e.target.value))}
                className="w-full accent-halo-cyan"
              />
            </div>

            {/* Nebula Preview */}
            <div className="relative h-32 rounded-lg overflow-hidden" style={{ background: background.gradient.bottomColor }}>
              <div 
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse at 30% 50%, ${background.nebula.color1} 0%, transparent 50%), radial-gradient(ellipse at 70% 50%, ${background.nebula.color2} 0%, transparent 50%)`,
                  opacity: background.nebula.opacity,
                  filter: `blur(${background.nebula.blur / 4}px)`
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white/50 text-sm">Nebula Preview</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 rounded-lg bg-halo-cyan text-bg-deep font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all duration-300 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
