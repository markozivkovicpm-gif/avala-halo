'use client';

import { AuthProvider } from '@/contexts/AuthContext';
import { SiteConfigProvider } from '@/contexts/SiteConfigContext';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <SiteConfigProvider>
        {children}
      </SiteConfigProvider>
    </AuthProvider>
  );
}
