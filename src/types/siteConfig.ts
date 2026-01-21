export interface AvailabilitySettings {
  workingDays: number[]; // 0-6 (Sunday-Saturday)
  workingHours: {
    start: string; // "09:00"
    end: string;   // "17:00"
  };
  breakTime?: {
    start: string;
    end: string;
  };
  blockedDates: string[]; // ISO date strings
  slotDuration: number; // minutes
}

export interface ThemeSettings {
  colors: {
    bgDeep: string;
    haloCyan: string;
    cardGold: string;
    textBlue: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  spacing: {
    sectionPadding: string;
    cardPadding: string;
    containerMaxWidth: string;
  };
}

export interface BackgroundSettings {
  gradient: {
    topColor: string;
    middleColor: string;
    bottomColor: string;
    angle: number;
  };
  stars: {
    enabled: boolean;
    count: number;
    minSize: number;
    maxSize: number;
    sizeRandomness: number; // 0-100, how random the sizes are
    colors: string[]; // multiple colors for variety
    colorRandomness: number; // 0-100, how much to vary from base colors
    opacity: number;
    opacityRandomness: number; // 0-100
    twinkle: {
      enabled: boolean;
      speed: number;
      intensity: number; // 0-100
    };
    movement: {
      enabled: boolean;
      speed: number; // pixels per second
      direction: 'up' | 'down' | 'left' | 'right' | 'random';
      parallax: boolean; // different speeds for different layers
    };
    layers: number; // 1-5 layers of stars for depth
  };
  shootingStars: {
    enabled: boolean;
    frequency: number; // seconds between shooting stars
    speed: number;
    length: number;
    color: string;
    glowIntensity: number;
    angle: number; // degrees
    randomAngle: boolean;
  };
  nebula: {
    enabled: boolean;
    color1: string;
    color2: string;
    opacity: number;
    blur: number;
  };
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  enabled: boolean;
  order: number;
}

export interface NavigationSettings {
  logoText: string;
  logoImage?: string;
  items: NavItem[];
  ctaButton: {
    text: string;
    href: string;
  };
}

export interface PageSection {
  id: string;
  type: 'hero' | 'services' | 'about' | 'booking' | 'gallery' | 'testimonials' | 'contact' | 'custom' | 'text' | 'image' | 'video' | 'divider' | 'cta' | 'features' | 'stats' | 'faq' | 'pricing';
  enabled: boolean;
  order: number;
  content?: SectionContent;
}

export interface GalleryImage {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  order: number;
}

export interface GallerySettings {
  images: GalleryImage[];
  layout: 'grid-2' | 'grid-3' | 'grid-4' | 'masonry' | 'carousel' | 'filmstrip';
  gap: 'none' | 'small' | 'medium' | 'large';
  aspectRatio: 'square' | 'landscape' | 'portrait' | 'auto';
  showCaptions: boolean;
  enableLightbox: boolean;
  hoverEffect: 'none' | 'zoom' | 'fade' | 'slide' | 'glow';
}

export interface TextSectionContent {
  heading?: string;
  subheading?: string;
  body: string;
  alignment: 'left' | 'center' | 'right';
  maxWidth: 'narrow' | 'medium' | 'wide' | 'full';
}

export interface ImageSectionContent {
  url: string;
  alt: string;
  caption?: string;
  size: 'small' | 'medium' | 'large' | 'full';
  alignment: 'left' | 'center' | 'right';
  rounded: boolean;
  shadow: boolean;
}

export interface VideoSectionContent {
  url: string;
  type: 'youtube' | 'vimeo' | 'file';
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  controls: boolean;
}

export interface CTASectionContent {
  heading: string;
  subheading?: string;
  buttonText: string;
  buttonLink: string;
  buttonStyle: 'primary' | 'secondary' | 'outline';
  backgroundStyle: 'solid' | 'gradient' | 'image';
  backgroundValue?: string;
}

export interface FeatureItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface FeaturesSectionContent {
  heading?: string;
  subheading?: string;
  items: FeatureItem[];
  columns: 2 | 3 | 4;
  iconStyle: 'emoji' | 'icon' | 'image';
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  icon?: string;
}

export interface StatsSectionContent {
  heading?: string;
  items: StatItem[];
  style: 'simple' | 'cards' | 'gradient';
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  open: boolean;
}

export interface FAQSectionContent {
  heading?: string;
  subheading?: string;
  items: FAQItem[];
  style: 'accordion' | 'list' | 'cards';
}

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted: boolean;
  buttonText: string;
  buttonLink: string;
}

export interface PricingSectionContent {
  heading?: string;
  subheading?: string;
  tiers: PricingTier[];
}

export interface DividerSectionContent {
  style: 'line' | 'dots' | 'stars' | 'gradient' | 'space';
  height: 'small' | 'medium' | 'large';
  color?: string;
}

export interface CustomSectionContent {
  html?: string;
  className?: string;
}

export type SectionContent = 
  | { type: 'text'; data: TextSectionContent }
  | { type: 'image'; data: ImageSectionContent }
  | { type: 'video'; data: VideoSectionContent }
  | { type: 'gallery'; data: GallerySettings }
  | { type: 'cta'; data: CTASectionContent }
  | { type: 'features'; data: FeaturesSectionContent }
  | { type: 'stats'; data: StatsSectionContent }
  | { type: 'faq'; data: FAQSectionContent }
  | { type: 'pricing'; data: PricingSectionContent }
  | { type: 'divider'; data: DividerSectionContent }
  | { type: 'custom'; data: CustomSectionContent }
  | Record<string, unknown>;

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  enabled: boolean;
  content: {
    heroTitle: string;
    heroSubtitle: string;
    sections: PageSection[];
  };
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  price: string;
  duration: string;
  icon: string;
  enabled: boolean;
}

export interface SiteConfig {
  // Content
  heroTitle: string;
  heroSubtitle: string;
  heroButtonText: string;
  aboutTitle: string;
  aboutText: string;
  aboutSubtext: string;
  aboutImage?: string;
  aboutImageSize: 'small' | 'medium' | 'large';
  services: ServiceItem[];
  
  // Settings
  availability: AvailabilitySettings;
  theme: ThemeSettings;
  background: BackgroundSettings;
  navigation: NavigationSettings;
  
  // Pages
  homeSections: PageSection[];
  customPages: CustomPage[];
  
  // Meta
  siteName: string;
  siteDescription: string;
  footerText: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroTitle: 'AVALA HALO',
  heroSubtitle: 'Mystical Tarot Readings & Ethereal Photography',
  heroButtonText: 'Begin Your Journey',
  aboutTitle: 'About the Seer',
  aboutText: 'For over a decade, I have walked the path between worlds, interpreting the whispers of the cosmos and translating celestial messages for those who seek guidance.',
  aboutSubtext: 'Every reading is a sacred conversation with the universe.',
  aboutImage: undefined,
  aboutImageSize: 'medium',
  
  services: [
    { id: 'tarot', title: 'Tarot Reading', description: 'Unlock the secrets of the cosmos with a personalized tarot session.', price: '$75', duration: '45 min', icon: 'tarot', enabled: true },
    { id: 'photography', title: 'Astral Photography', description: 'Capture your ethereal essence in a cosmic photography session.', price: '$150', duration: '90 min', icon: 'camera', enabled: true },
    { id: 'birthchart', title: 'Birth Chart Analysis', description: 'Discover the celestial blueprint of your soul.', price: '$100', duration: '60 min', icon: 'stars', enabled: true },
    { id: 'ceremony', title: 'Full Moon Ceremony', description: 'Join our sacred full moon gatherings for collective healing.', price: '$50', duration: '120 min', icon: 'moon', enabled: true },
  ],
  
  availability: {
    workingDays: [1, 2, 3, 4, 5], // Mon-Fri
    workingHours: { start: '09:00', end: '17:00' },
    breakTime: { start: '12:00', end: '13:00' },
    blockedDates: [],
    slotDuration: 60,
  },
  
  theme: {
    colors: {
      bgDeep: '#050510',
      haloCyan: '#00f0ff',
      cardGold: '#eebc51',
      textBlue: '#aeeeff',
    },
    fonts: {
      heading: 'Cinzel',
      body: 'Montserrat',
    },
    spacing: {
      sectionPadding: '5rem',
      cardPadding: '2rem',
      containerMaxWidth: '1200px',
    },
  },
  
  background: {
    gradient: {
      topColor: '#1a103c',
      middleColor: '#0a0820',
      bottomColor: '#050510',
      angle: 180,
    },
    stars: {
      enabled: true,
      count: 200,
      minSize: 0.5,
      maxSize: 3,
      sizeRandomness: 70,
      colors: ['#ffffff', '#aeeeff', '#00f0ff'],
      colorRandomness: 30,
      opacity: 0.8,
      opacityRandomness: 50,
      twinkle: {
        enabled: true,
        speed: 4,
        intensity: 60,
      },
      movement: {
        enabled: false,
        speed: 0.5,
        direction: 'up',
        parallax: true,
      },
      layers: 3,
    },
    shootingStars: {
      enabled: true,
      frequency: 8,
      speed: 2,
      length: 150,
      color: '#ffffff',
      glowIntensity: 80,
      angle: 45,
      randomAngle: true,
    },
    nebula: {
      enabled: true,
      color1: '#00f0ff',
      color2: '#eebc51',
      opacity: 0.15,
      blur: 100,
    },
  },
  
  navigation: {
    logoText: 'AVALA HALO',
    logoImage: undefined,
    items: [
      { id: 'services', label: 'Services', href: '#services', enabled: true, order: 0 },
      { id: 'about', label: 'About', href: '#about', enabled: true, order: 1 },
    ],
    ctaButton: {
      text: 'Book a Reading',
      href: '#booking',
    },
  },
  
  homeSections: [
    { id: 'hero', type: 'hero', enabled: true, order: 0 },
    { id: 'services', type: 'services', enabled: true, order: 1 },
    { id: 'about', type: 'about', enabled: true, order: 2 },
    { id: 'booking', type: 'booking', enabled: true, order: 3 },
  ],
  
  customPages: [],
  
  siteName: 'Avala Halo',
  siteDescription: 'Mystical Tarot Readings & Ethereal Photography',
  footerText: '© 2026 Avala Halo. All rights reserved.',
};
