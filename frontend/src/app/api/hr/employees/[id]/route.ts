import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { hash } from 'bcryptjs';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: params.id },
            select: {
                id: true,
                name: true,
                email: true,
                nif: true,
                jobTitle: true,
                phone: true,
                address: true,
                salary: true,
                bankDetails: true,
                photoUrl: true,
                documentUrl: true,
                cvUrl: true,
                role: true,
                status: true,
                createdAt: true,

                // Add new fields to select
                employeeCode: true,
                birthDate: true,
                gender: true,
                maritalStatus: true,
                addressNumber: true,
                addressComplement: true,
                neighborhood: true,
                city: true,
                province: true,
                mobilePhone: true,
                emailPersonal: true,
                notes: true,
                pin: true,


                // Include Shift Info
                shiftAssignments: {
                    where: {
                        effectiveDate: { lte: new Date() },
                        OR: [{ endDate: null }, { endDate: { gte: new Date() } }]
                    },
                    include: { shift: true },
                    take: 1
                }
            }
        });

        if (!user) return NextResponse.json({ error: 'Funcionario não encontrado' }, { status: 404 });

        return NextResponse.json(user);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();

        // Destructure fields that should NOT be passed directly to prisma.user.update
        // shiftAssignments and shiftId are UI/Relation fields, not User model fields.
        // id, createdAt, updatedAt are read-only or managed automatically.
        const {
            id,
            createdAt,
            updatedAt,
            password,
            email, // Handled if logic exists, otherwise ignored/prevented
            shiftAssignments,
            shiftId,
            ...updates
        } = body;

        const dataToUpdate: any = { ...updates };

        // Handle numeric fields safely
        if (updates.salary !== undefined && updates.salary !== null) {
            const parsedSalary = parseFloat(updates.salary);
            if (!isNaN(parsedSalary)) {
                dataToUpdate.salary = parsedSalary;
            } else {
                delete dataToUpdate.salary; // Remove invalid value
            }
        }

        // Handle date fields safely
        if (updates.birthDate) {
            try {
                const parsedDate = new Date(updates.birthDate);
                if (!isNaN(parsedDate.getTime())) {
                    dataToUpdate.birthDate = parsedDate;
                } else {
                    delete dataToUpdate.birthDate; // Remove invalid date
                }
            } catch {
                delete dataToUpdate.birthDate;
            }
        }

        if (password && password.length > 0) {
            dataToUpdate.password = await hash(password, 12);
        }

        // Handle Shift Assignment
        // Logic: If shiftId is provided (even empty string), we might need to update.
        // If it's undefined (not sent), we do nothing.
        // Since we destructure it, we check if it was in 'body'.
        if ('shiftId' in body) {
            const now = new Date();

            // Find current active assignment
            const currentAssignment = await prisma.shiftAssignment.findFirst({
                where: {
                    userId: params.id,
                    effectiveDate: { lte: now },
                    OR: [{ endDate: null }, { endDate: { gte: now } }]
                }
            });

            // If we have a new shiftId (or empty to clear) and it differs from current
            if (shiftId !== (currentAssignment?.shiftId || '')) {
                // If there's an active assignment, terminate it
                if (currentAssignment) {
                    await prisma.shiftAssignment.update({
                        where: { id: currentAssignment.id },
                        data: { endDate: now }
                    });
                }

                // If new shiftId is valid (not empty), create new assignment
                if (shiftId) {
                    await prisma.shiftAssignment.create({
                        data: {
                            userId: params.id,
                            shiftId: shiftId,
                            effectiveDate: now
                        }
                    });
                }
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id: params.id },
            data: dataToUpdate,
            include: {
                shiftAssignments: {
                    where: {
                        effectiveDate: { lte: new Date() },
                        OR: [{ endDate: null }, { endDate: { gte: new Date() } }]
                    },
                    include: { shift: true },
                    take: 1
                }
            }
        });

        // Remove sensitive data
        const { password: _, ...userWithoutPassword } = updatedUser;
        return NextResponse.json(userWithoutPassword);

    } catch (error: any) {
        console.error('Error updating employee:', error);

        // Provide more specific error messages
        if (error.code === 'P2002') {
            return NextResponse.json({
                error: 'Email ou NIF já existe no sistema'
            }, { status: 400 });
        }

        if (error.code === 'P2025') {
            return NextResponse.json({
                error: 'Funcionário não encontrado'
            }, { status: 404 });
        }

        return NextResponse.json({
            error: error.message || 'Erro ao atualizar funcionário',
            details: error.toString()
        }, { status: 500 });
    }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);

        // Only ADMIN can delete employees
        if (!session || session.user.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = params.id;

        // Check if user exists
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                invoices: { take: 1 },
                transactions: { take: 1 },
                cashSessions: { take: 1 }
            }
        });

        if (!user) {
            return NextResponse.json({
                error: 'Funcionário não encontrado'
            }, { status: 404 });
        }

        // Prevent deletion if user has associated records
        if (user.invoices.length > 0 || user.transactions.length > 0 || user.cashSessions.length > 0) {
            return NextResponse.json({
                error: 'Não é possível eliminar funcionário com histórico de vendas ou transações. Considere desativar o funcionário em vez de eliminar.'
            }, { status: 400 });
        }

        // Delete related records first (comprehensive cascade delete)
        console.log(`🗑️ Deleting all records for user: ${userId}`);

        // 1. Attendance & HR Core
        await prisma.timeEntry.deleteMany({ where: { userId } });
        await prisma.absence.deleteMany({ where: { userId } });
        await prisma.shiftAssignment.deleteMany({ where: { userId } });

        // 2. HR Benefits & Salary
        await prisma.benefitAssignment.deleteMany({ where: { userId } });
        await prisma.salaryAdjustment.deleteMany({ where: { userId } });

        // 3. Performance & Training
        await prisma.performanceReview.deleteMany({ where: { userId } });
        await prisma.trainingEnrollment.deleteMany({ where: { userId } });
        await prisma.skillMatrix.deleteMany({ where: { userId } });
        await prisma.goal.deleteMany({ where: { userId } });

        // 4. System & Audit
        await prisma.auditLog.deleteMany({ where: { userId } });

        console.log(`✅ All related records deleted`);

        // Finally, delete the user
        await prisma.user.delete({
            where: { id: userId }
        });

        // Log the deletion
        await prisma.auditLog.create({
            data: {
                userId: session.user.id,
                action: 'DELETE_EMPLOYEE',
                entity: 'User',
                entityId: userId,
                details: JSON.stringify({
                    deletedUserName: user.name,
                    deletedUserEmail: user.email
                })
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Funcionário eliminado com sucesso'
        });

    } catch (error: any) {
        console.error('Error deleting employee:', error);

        if (error.code === 'P2003') {
            return NextResponse.json({
                error: 'Não é possível eliminar funcionário com registros associados'
            }, { status: 400 });
        }

        if (error.code === 'P2025') {
            return NextResponse.json({
                error: 'Funcionário não encontrado'
            }, { status: 404 });
        }

        return NextResponse.json({
            error: error.message || 'Erro ao eliminar funcionário',
            details: error.toString()
        }, { status: 500 });
    }
}
