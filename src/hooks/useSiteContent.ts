'use client';

import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutText: string;
  aboutSubtext: string;
  services: {
    id: string;
    title: string;
    description: string;
    price: string;
    duration: string;
  }[];
}

export const DEFAULT_CONTENT: SiteContent = {
  heroTitle: 'AVALA HALO',
  heroSubtitle: 'Mystical Tarot Readings & Ethereal Photography',
  aboutTitle: 'About the Seer',
  aboutText: 'For over a decade, I have walked the path between worlds, interpreting the whispers of the cosmos and translating celestial messages for those who seek guidance. My practice blends ancient tarot wisdom with modern intuitive techniques.',
  aboutSubtext: 'Every reading is a sacred conversation with the universe. I create a space where the mystical meets the meaningful, helping you navigate life\'s journey with clarity and cosmic insight.',
  services: [
    { id: 'tarot', title: 'Tarot Reading', description: 'Unlock the secrets of the cosmos with a personalized tarot session. Each card reveals a pathway through the astral realm.', price: '$75', duration: '45 min' },
    { id: 'photography', title: 'Astral Photography', description: 'Capture your ethereal essence in a cosmic photography session, blending reality with the mystical.', price: '$150', duration: '90 min' },
    { id: 'birthchart', title: 'Birth Chart Analysis', description: 'Discover the celestial blueprint of your soul. A deep dive into your natal chart and planetary alignments.', price: '$100', duration: '60 min' },
    { id: 'ceremony', title: 'Full Moon Ceremony', description: 'Join our sacred full moon gatherings for collective healing, manifestation, and cosmic connection.', price: '$50', duration: '120 min' },
  ],
};

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      // If Firestore is not initialized, use defaults
      if (!db) {
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'site_content', 'main');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setContent({ ...DEFAULT_CONTENT, ...docSnap.data() as SiteContent });
        }
      } catch (error) {
        console.error('Error fetching site content:', error);
        // Fallback to default content on error
      } finally {
        setLoading(false);
      }
    }

    fetchContent();
  }, []);

  return { content, loading };
}
