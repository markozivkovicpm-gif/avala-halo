'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useSiteConfig } from '@/contexts/SiteConfigContext';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ContentEditor from './tabs/ContentEditor';
import AvailabilityEditor from './tabs/AvailabilityEditor';
import ThemeEditor from './tabs/ThemeEditor';
import BackgroundEditor from './tabs/BackgroundEditor';
import NavigationEditor from './tabs/NavigationEditor';
import ServicesEditor from './tabs/ServicesEditor';
import PagesEditor from './tabs/PagesEditor';
import PageBuilder from './tabs/PageBuilder';
import BookingsEditor from './tabs/BookingsEditor';
import MediaLibrary from './tabs/MediaLibrary';

const TABS = [
  { id: 'bookings', label: 'Bookings', icon: '📋' },
  { id: 'media', label: 'Media', icon: '🖼️' },
  { id: 'content', label: 'Content', icon: '📝' },
  { id: 'services', label: 'Services', icon: '✨' },
  { id: 'availability', label: 'Availability', icon: '📅' },
  { id: 'theme', label: 'Theme', icon: '🎨' },
  { id: 'background', label: 'Background', icon: '🌌' },
  { id: 'navigation', label: 'Navigation', icon: '🧭' },
  { id: 'pages', label: 'Pages', icon: '📄' },
  { id: 'builder', label: 'Page Builder', icon: '🔧' },
];

function LoginForm() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid credentials';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-card p-8 w-full max-w-md">
        <h1 className="font-cinzel text-2xl text-center text-gradient-hero mb-8">
          Admin Portal
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-halo-cyan text-bg-deep font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all duration-300 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { user, signOut } = useAuth();
  const { config, loading: configLoading, updateConfig, resetToDefaults } = useSiteConfig();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('bookings');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const handleSave = async (updates: Partial<typeof config>) => {
    setSaving(true);
    try {
      await updateConfig(updates);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) {
      await resetToDefaults();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (configLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-halo-cyan/30 border-t-halo-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <div className="sticky top-16 z-40 backdrop-blur-xl bg-bg-deep/80 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-cinzel text-xl text-gradient-hero">Admin Panel</h1>
            <span className="text-text-blue/40 text-sm hidden md:block">|</span>
            <span className="text-text-blue/60 text-sm hidden md:block">{user?.email}</span>
          </div>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="text-halo-cyan text-sm flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Saved!
              </span>
            )}
            <button
              onClick={() => window.open('/', '_blank')}
              className="px-3 py-1.5 text-sm border border-white/20 rounded-lg text-text-blue/70 hover:border-halo-cyan hover:text-halo-cyan transition-all"
            >
              Preview Site
            </button>
            <button
              onClick={handleReset}
              className="px-3 py-1.5 text-sm border border-red-500/30 rounded-lg text-red-400/70 hover:border-red-500 hover:text-red-400 transition-all"
            >
              Reset
            </button>
            <button
              onClick={handleSignOut}
              className="px-3 py-1.5 text-sm border border-white/20 rounded-lg text-text-blue/70 hover:border-white/40 transition-all"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-48 flex-shrink-0">
            <nav className="glass-card p-2 sticky top-36">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full px-4 py-3 rounded-lg text-left text-sm font-medium transition-all flex items-center gap-3 ${
                    activeTab === tab.id
                      ? 'bg-halo-cyan/20 text-halo-cyan'
                      : 'text-text-blue/70 hover:bg-white/5 hover:text-text-blue'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            <div className="glass-card p-6">
              {activeTab === 'bookings' && (
                <BookingsEditor />
              )}
              {activeTab === 'media' && (
                <MediaLibrary />
              )}
              {activeTab === 'content' && (
                <ContentEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'services' && (
                <ServicesEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'availability' && (
                <AvailabilityEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'theme' && (
                <ThemeEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'background' && (
                <BackgroundEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'navigation' && (
                <NavigationEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'pages' && (
                <PagesEditor config={config} onSave={handleSave} saving={saving} />
              )}
              {activeTab === 'builder' && (
                <PageBuilder config={config} onSave={handleSave} saving={saving} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-halo-cyan/30 border-t-halo-cyan rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return <AdminDashboard />;
}
