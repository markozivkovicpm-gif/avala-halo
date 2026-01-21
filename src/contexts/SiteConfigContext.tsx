'use client';

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { SiteConfig, DEFAULT_SITE_CONFIG } from '@/types/siteConfig';

interface SiteConfigContextType {
  config: SiteConfig;
  loading: boolean;
  updateConfig: (updates: Partial<SiteConfig>) => Promise<void>;
  resetToDefaults: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextType | undefined>(undefined);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  // Fetch config from local API
  const fetchConfig = useCallback(async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        setConfig({ ...DEFAULT_SITE_CONFIG, ...data });
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const updateConfig = async (updates: Partial<SiteConfig>) => {
    // Optimistically update local state
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    
    try {
      const response = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        // Revert on error
        setConfig(config);
        throw new Error('Failed to save config');
      }
      
      const data = await response.json();
      setConfig(data.config);
    } catch (error) {
      console.error('Error updating config:', error);
      // Revert to previous state on error
      setConfig(config);
      throw error;
    }
  };

  const resetToDefaults = async () => {
    try {
      const response = await fetch('/api/config', {
        method: 'POST',
      });
      
      if (response.ok) {
        setConfig(DEFAULT_SITE_CONFIG);
      }
    } catch (error) {
      console.error('Error resetting config:', error);
      throw error;
    }
  };

  return (
    <SiteConfigContext.Provider value={{ config, loading, updateConfig, resetToDefaults }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  const context = useContext(SiteConfigContext);
  if (context === undefined) {
    throw new Error('useSiteConfig must be used within a SiteConfigProvider');
  }
  return context;
}
