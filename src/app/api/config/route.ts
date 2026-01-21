import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { SiteConfig, DEFAULT_SITE_CONFIG } from '@/types/siteConfig';

const CONFIG_PATH = path.join(process.cwd(), 'data', 'siteConfig.json');

function ensureConfigExists(): void {
  const dir = path.dirname(CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(CONFIG_PATH)) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(DEFAULT_SITE_CONFIG, null, 2));
  }
}

function readConfig(): SiteConfig {
  ensureConfigExists();
  try {
    const data = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return { ...DEFAULT_SITE_CONFIG, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

function writeConfig(config: SiteConfig): void {
  ensureConfigExists();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

// GET - Retrieve current config
export async function GET() {
  try {
    const config = readConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error('Error reading config:', error);
    return NextResponse.json(DEFAULT_SITE_CONFIG);
  }
}

// PUT - Update config
export async function PUT(request: NextRequest) {
  try {
    const updates = await request.json();
    const currentConfig = readConfig();
    const newConfig = { ...currentConfig, ...updates };
    writeConfig(newConfig);
    return NextResponse.json({ success: true, config: newConfig });
  } catch (error) {
    console.error('Error updating config:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}

// POST - Reset to defaults
export async function POST() {
  try {
    writeConfig(DEFAULT_SITE_CONFIG);
    return NextResponse.json({ success: true, config: DEFAULT_SITE_CONFIG });
  } catch (error) {
    console.error('Error resetting config:', error);
    return NextResponse.json(
      { error: 'Failed to reset config' },
      { status: 500 }
    );
  }
}
