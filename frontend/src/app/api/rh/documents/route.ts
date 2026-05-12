import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const templates = await prisma.documentTemplate.findMany({
            where: {
                isActive: true
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(templates);
    } catch (error) {
        return NextResponse.json({ error: 'Error fetching documents' }, { status: 500 });
    }
}

const { writeFile } = require('fs/promises');
const path = require('path');
const { join } = require('path');

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const type = formData.get('type') as string;
        let typeInput = type; // Variable to allow overriding type (e.g. UPLOAD -> CUSTOM if converted)

        let content = '';
        let title = formData.get('title') as string;
        let description = formData.get('description') as string;
        let category = formData.get('category') as string || 'GERAL';

        if (type === 'UPLOAD') {
            const file = formData.get('file') as File;
            if (!file) {
                return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
            }

            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            if (file.name.endsWith('.docx')) {
                // Smart Import: Convert Word to HTML
                const mammoth = require('mammoth');
                const { value: html } = await mammoth.convertToHtml({ buffer: buffer });

                // Save as EDITABLE Custom template
                typeInput = 'CUSTOM';
                content = `
                    <div class="imported-docx" style="font-family: 'Times New Roman';">
                        ${html}
                    </div>
                `;
            } else {
                // Standard File Upload (PDF, Image, etc)
                // Create unique filename
                const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
                const uploadDir = join(process.cwd(), 'public', 'uploads', 'documents');
                const filepath = join(uploadDir, filename);

                await writeFile(filepath, buffer);
                content = `/uploads/documents/${filename}`;
                typeInput = 'UPLOAD';
            }
        } else {
            content = formData.get('content') as string;
            typeInput = type;
        }

        const template = await prisma.documentTemplate.create({
            data: {
                title,
                description,
                type: typeInput,
                content,
                category,
                isSystem: false,
                isActive: true
            }
        });

        return NextResponse.json(template);
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: 'Error creating document' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        await prisma.documentTemplate.update({
            where: { id },
            data: { isActive: false } // Soft delete
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Error deleting document' }, { status: 500 });
    }
}
