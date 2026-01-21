import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { writeFile, mkdir, unlink } from 'fs/promises';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
const MEDIA_DB_PATH = path.join(process.cwd(), 'data', 'media.json');

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  size: number;
  type: string;
  width?: number;
  height?: number;
  alt?: string;
  tags?: string[];
  folder?: string;
  uploadedAt: string;
}

interface MediaDatabase {
  items: MediaItem[];
}

function ensureDbExists(): void {
  const dir = path.dirname(MEDIA_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(MEDIA_DB_PATH)) {
    fs.writeFileSync(MEDIA_DB_PATH, JSON.stringify({ items: [] }, null, 2));
  }
}

function readMediaDb(): MediaDatabase {
  ensureDbExists();
  const data = fs.readFileSync(MEDIA_DB_PATH, 'utf-8');
  return JSON.parse(data);
}

function writeMediaDb(db: MediaDatabase): void {
  ensureDbExists();
  fs.writeFileSync(MEDIA_DB_PATH, JSON.stringify(db, null, 2));
}

// GET - List all media
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get('folder');
    const tag = searchParams.get('tag');

    const db = readMediaDb();
    let items = db.items;

    if (folder) {
      items = items.filter(item => item.folder === folder);
    }
    if (tag) {
      items = items.filter(item => item.tags?.includes(tag));
    }

    // Sort by upload date, newest first
    items.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Error fetching media:', error);
    return NextResponse.json({ error: 'Failed to fetch media' }, { status: 500 });
  }
}

// POST - Upload new media
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const folder = formData.get('folder') as string || 'general';
    const tags = formData.get('tags') as string || '';

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    // Ensure upload directory exists
    const folderPath = path.join(UPLOAD_DIR, folder);
    await mkdir(folderPath, { recursive: true });

    const db = readMediaDb();
    const uploadedItems: MediaItem[] = [];

    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Generate unique filename
      const ext = path.extname(file.name);
      const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9-_]/g, '-');
      const uniqueId = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
      const filename = `${baseName}-${uniqueId}${ext}`;
      const filepath = path.join(folderPath, filename);

      // Write file
      await writeFile(filepath, buffer);

      // Create media item
      const mediaItem: MediaItem = {
        id: uniqueId,
        filename,
        originalName: file.name,
        url: `/uploads/${folder}/${filename}`,
        size: file.size,
        type: file.type,
        folder,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
        uploadedAt: new Date().toISOString(),
      };

      db.items.push(mediaItem);
      uploadedItems.push(mediaItem);
    }

    writeMediaDb(db);

    return NextResponse.json({ 
      success: true, 
      items: uploadedItems,
      message: `${uploadedItems.length} file(s) uploaded successfully`
    });
  } catch (error) {
    console.error('Error uploading media:', error);
    return NextResponse.json({ error: 'Failed to upload media' }, { status: 500 });
  }
}

// DELETE - Delete media
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Media ID required' }, { status: 400 });
    }

    const db = readMediaDb();
    const itemIndex = db.items.findIndex(item => item.id === id);

    if (itemIndex === -1) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    const item = db.items[itemIndex];

    // Delete file from disk
    const filepath = path.join(process.cwd(), 'public', item.url);
    try {
      await unlink(filepath);
    } catch (e) {
      console.error('File already deleted or not found:', e);
    }

    // Remove from database
    db.items.splice(itemIndex, 1);
    writeMediaDb(db);

    return NextResponse.json({ success: true, message: 'Media deleted' });
  } catch (error) {
    console.error('Error deleting media:', error);
    return NextResponse.json({ error: 'Failed to delete media' }, { status: 500 });
  }
}

// PATCH - Update media metadata
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, alt, tags, folder } = body;

    if (!id) {
      return NextResponse.json({ error: 'Media ID required' }, { status: 400 });
    }

    const db = readMediaDb();
    const item = db.items.find(item => item.id === id);

    if (!item) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    if (alt !== undefined) item.alt = alt;
    if (tags !== undefined) item.tags = tags;
    if (folder !== undefined) item.folder = folder;

    writeMediaDb(db);

    return NextResponse.json({ success: true, item });
  } catch (error) {
    console.error('Error updating media:', error);
    return NextResponse.json({ error: 'Failed to update media' }, { status: 500 });
  }
}
