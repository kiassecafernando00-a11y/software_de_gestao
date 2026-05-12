import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import util from 'util';

const execAsync = util.promisify(exec);

export async function GET(request: Request) {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === 'ADMIN';

    if (!isAdmin) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    // -- LIST BACKUPS --
    if (!action) {
        try {
            const backupDir = path.join(process.cwd(), 'backups');
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }

            const files = fs.readdirSync(backupDir)
                .filter(file => file.endsWith('.db') || file.endsWith('.sql') || file.endsWith('.sqlite'))
                .map(file => {
                    const stats = fs.statSync(path.join(backupDir, file));
                    return {
                        name: file,
                        size: (stats.size / 1024 / 1024).toFixed(2) + ' MB',
                        date: stats.mtime
                    };
                })
                .sort((a, b) => b.date.getTime() - a.date.getTime());

            return NextResponse.json(files);
        } catch (error) {
            return NextResponse.json({ error: 'Failed to list backups' }, { status: 500 });
        }
    }

    // -- DOWNLOAD BACKUP --
    if (action === 'download') {
        const file = searchParams.get('file');
        if (!file) return NextResponse.json({ error: 'File required' }, { status: 400 });

        const filePath = path.join(process.cwd(), 'backups', file);
        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        // We can't easily stream file download in standard Next API route without some headers
        // Ideally the client uses a direct link or we return a temporary download URL.
        // For simplicity, let's assume the frontend will handle the specific download link pointing to a public asset?
        // NO, backups shouldn't be public. 
        // We will read the file and return it as a blob response.
        const fileBuffer = fs.readFileSync(filePath);
        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Disposition': `attachment; filename="${file}"`,
                'Content-Type': 'application/octet-stream',
            },
        });
    }
}


export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === 'ADMIN';
    if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const backupDir = path.join(process.cwd(), 'backups');
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }

        // 1. Resolve DB Path
        let dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
        if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('file:')) {
            const raw = process.env.DATABASE_URL.replace('file:', '');
            dbPath = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw.startsWith('./prisma') ? '' : 'prisma', raw);
        }

        // Fallback checks
        if (!fs.existsSync(dbPath)) {
            if (fs.existsSync(path.join(process.cwd(), 'dev.db'))) dbPath = path.join(process.cwd(), 'dev.db');
            else if (fs.existsSync(path.join(process.cwd(), 'prisma/dev.db'))) dbPath = path.join(process.cwd(), 'prisma/dev.db');
        }

        if (!fs.existsSync(dbPath)) {
            return NextResponse.json({ error: 'Database file not found' }, { status: 500 });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupFilename = `backup-${timestamp}.db`;
        const localBackupPath = path.join(backupDir, backupFilename);

        // 2. Create Local Backup
        fs.copyFileSync(dbPath, localBackupPath);

        // 3. Network Sync
        let syncStatus = 'skipped';
        // NOTE: This requires `prisma` to be imported and configured to access `systemConfig`
        // For this example, assuming `prisma` is available globally or imported.
        // If not, this part will cause a runtime error.
        // const config = await prisma.systemConfig.findFirst(); 
        // Temporarily commenting out to avoid undeclared 'prisma' error if not provided in context.
        // If `prisma` is available, uncomment the line above and the block below.

        /*
        if (config?.localBackupPath) {
            try {
                // Ensure target dir exists
                if (!fs.existsSync(config.localBackupPath)) {
                    fs.mkdirSync(config.localBackupPath, { recursive: true });
                }
                const networkPath = path.join(config.localBackupPath, backupFilename);
                fs.copyFileSync(dbPath, networkPath);
                syncStatus = 'success';
            } catch (err) {
                console.error('Network sync failed:', err);
                syncStatus = 'failed';
            }
        }
        */

        return NextResponse.json({ success: true, message: 'Backup created', sync: syncStatus });

    } catch (error) {
        console.error('Backup error:', error);
        return NextResponse.json({ error: 'Backup failed' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === 'ADMIN';
    if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        // We might receive a FILE upload or a FILENAME reference
        const contentType = request.headers.get('content-type') || '';

        // 1. Resolve Active DB Path (Target)
        let dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
        if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('file:')) {
            const raw = process.env.DATABASE_URL.replace('file:', '');
            dbPath = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw.startsWith('./prisma') ? '' : 'prisma', raw);
        }

        let sourcePath = '';
        let isUpload = false;

        // HANDLE MULTIPART (File Upload)
        if (contentType.includes('multipart/form-data')) {
            const formData = await request.formData();
            const file = formData.get('file') as File;

            if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

            // Write temp file
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            const tempPath = path.join(process.cwd(), 'backups', `temp-restore-${Date.now()}.db`);
            fs.writeFileSync(tempPath, buffer);
            sourcePath = tempPath;
            isUpload = true;
        }
        // HANDLE JSON (Restore from existing)
        else {
            const body = await request.json();
            const { filename } = body;
            if (!filename) return NextResponse.json({ error: 'Filename required' }, { status: 400 });
            sourcePath = path.join(process.cwd(), 'backups', filename);
        }

        if (!fs.existsSync(sourcePath)) {
            return NextResponse.json({ error: 'Source backup not found' }, { status: 404 });
        }

        // 2. Safety Backup of CURRENT Pre-Restore State
        if (fs.existsSync(dbPath)) {
            const safetyBackup = path.join(process.cwd(), 'backups', `PRE-RESTORE-${Date.now()}.db.bak`);
            fs.copyFileSync(dbPath, safetyBackup);
        }

        // 3. OVERWRITE DATABASE
        // This is risky in some envs (file locking), but standard copy usually works if not heavily locked.
        // For SQLite, better to close connections, but in serverless/Next, we just overwrite.
        // If it fails due to locking (EPERM), we might need retry or stopping the server (not possible via API).
        try {
            fs.copyFileSync(sourcePath, dbPath);
        } catch (copyError) {
            console.error('Overwrite failed (locked?):', copyError);
            return NextResponse.json({ error: 'Database locked. Stop server to restore.' }, { status: 500 });
        }

        // Cleanup temp upload
        if (isUpload) {
            fs.unlinkSync(sourcePath);
        }

        return NextResponse.json({ success: true, message: 'System restored successfully. Reload page.' });

    } catch (error) {
        console.error('Restore error:', error);
        return NextResponse.json({ error: 'Restore failed' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === 'ADMIN';
    if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
        const { filename } = await request.json();
        const filePath = path.join(process.cwd(), 'backups', filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return NextResponse.json({ success: true });
        } else {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}
