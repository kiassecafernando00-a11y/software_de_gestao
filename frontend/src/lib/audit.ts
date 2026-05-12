import { prisma } from './prisma';

export async function logAudit(
    action: string,
    entity: string,
    details: string,
    entityId?: string,
    userId?: string
) {
    try {
        await prisma.auditLog.create({
            data: {
                action,
                entity,
                details,
                entityId: entityId ? String(entityId) : null,
                userId: userId || null, // In a real app, ideally get session user here if not passed
            }
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
        // Do not throw, audit failure should not block main flow (usually)
    }
}
