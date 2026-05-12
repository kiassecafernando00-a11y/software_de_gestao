import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { employeeId, type, timestamp, device, qrHash } = body;

        // Validation
        if (!employeeId || !type || !timestamp) {
            return NextResponse.json({
                error: 'Missing required fields'
            }, { status: 400 });
        }

        // Validate type
        if (type !== 'CHECK_IN' && type !== 'CHECK_OUT') {
            return NextResponse.json({
                error: 'Invalid type'
            }, { status: 400 });
        }

        // Validate timestamp with clock skew tolerance
        // Allow up to 5 minutes in the future to account for clock drift between devices
        const recordTime = new Date(timestamp);
        const now = new Date();
        const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000; // 5 minutes
        const futureLimit = new Date(now.getTime() + MAX_CLOCK_SKEW_MS);

        if (recordTime > futureLimit) {
            return NextResponse.json({
                error: 'O carimbo de data/hora não pode ser futuro',
                message: 'Por favor, verifique a hora do seu dispositivo'
            }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id: employeeId },
            select: {
                id: true,
                name: true,
                qrCode: true,
                shiftAssignments: {
                    where: {
                        effectiveDate: { lte: recordTime },
                        OR: [
                            { endDate: null },
                            { endDate: { gte: recordTime } }
                        ]
                    },
                    include: {
                        shift: true
                    },
                    take: 1
                }
            }
        });

        if (!user) {
            return NextResponse.json({
                error: 'Employee not found'
            }, { status: 404 });
        }

        // Validate QR Code hash (security)
        if (qrHash && user.qrCode) {
            const validHash = crypto
                .createHash('sha256')
                .update(user.qrCode + employeeId)
                .digest('hex')
                .substring(0, 16);

            if (qrHash !== validHash) {
                return NextResponse.json({
                    error: 'Invalid QR Code'
                }, { status: 403 });
            }
        }

        // Check for duplicates (same user, same minute)
        const oneMinuteBefore = new Date(recordTime);
        oneMinuteBefore.setMinutes(oneMinuteBefore.getMinutes() - 1);
        const oneMinuteAfter = new Date(recordTime);
        oneMinuteAfter.setMinutes(oneMinuteAfter.getMinutes() + 1);

        const duplicate = await prisma.timeEntry.findFirst({
            where: {
                userId: employeeId,
                date: {
                    gte: oneMinuteBefore,
                    lte: oneMinuteAfter
                }
            }
        });

        if (duplicate) {
            return NextResponse.json({
                error: 'Duplicate entry detected',
                message: 'Já existe um registro próximo a este horário'
            }, { status: 400 });
        }

        // 🔒 TRAVA DE SEGURANÇA: Prevenir duplicatas no mesmo dia
        const startOfDay = new Date(recordTime);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(recordTime);
        endOfDay.setHours(23, 59, 59, 999);

        if (type === 'CHECK_IN') {
            // Verificar se já tem entrada hoje
            const existingCheckin = await prisma.timeEntry.findFirst({
                where: {
                    userId: employeeId,
                    date: {
                        gte: startOfDay,
                        lte: endOfDay
                    }
                    // Removido checkIn: { not: null } - causava erro
                }
            });

            if (existingCheckin && existingCheckin.checkIn) {
                const time = new Date(existingCheckin.checkIn).toLocaleTimeString('pt-PT', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                return NextResponse.json({
                    error: 'ENTRADA JÁ REGISTRADA',
                    message: `Você já registrou entrada hoje às ${time}`,
                    existingTime: time
                }, { status: 400 });
            }
        } else {
            // CHECK_OUT: Verificar se já tem saída hoje
            const existingCheckout = await prisma.timeEntry.findFirst({
                where: {
                    userId: employeeId,
                    date: {
                        gte: startOfDay,
                        lte: endOfDay
                    }
                }
            });

            if (existingCheckout && existingCheckout.checkOut) {
                const time = new Date(existingCheckout.checkOut).toLocaleTimeString('pt-PT', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                return NextResponse.json({
                    error: 'SAÍDA JÁ REGISTRADA',
                    message: `Você já registrou saída hoje às ${time}`,
                    existingTime: time
                }, { status: 400 });
            }
        }

        // Create or update time entry
        let timeEntry;

        if (type === 'CHECK_IN') {
            // ⏰ CONTROLE DE PONTUALIDADE DINÂMICO
            // Se o funcionário tiver um turno atribuído, usa o horário do turno.
            // Caso contrário, mantém o padrão de 08:30 como fallback.

            const activeAssignment = user?.shiftAssignments?.[0];
            const shift = activeAssignment?.shift;

            let DEADLINE_HOUR = 8;
            let DEADLINE_MINUTE = 30;

            if (shift && shift.startTime) {
                const [h, m] = shift.startTime.split(':').map(Number);
                if (!isNaN(h) && !isNaN(m)) {
                    DEADLINE_HOUR = h;
                    DEADLINE_MINUTE = m;
                    console.log(`📋 Turno detectado para ${user.name}: ${shift.name} (${shift.startTime})`);
                }
            } else {
                console.log(`ℹ️ Nenhum turno ativo para ${user.name}, usando padrão 08:30`);
            }

            const checkInHour = recordTime.getHours();
            const checkInMinute = recordTime.getMinutes();

            const isLate = (checkInHour > DEADLINE_HOUR) ||
                (checkInHour === DEADLINE_HOUR && checkInMinute > DEADLINE_MINUTE);

            let lateHours = 0;
            if (isLate) {
                // Calcular quantas horas de atraso baseado na meta do turno
                const deadlineTime = new Date(recordTime);
                deadlineTime.setHours(DEADLINE_HOUR, DEADLINE_MINUTE, 0, 0);

                const diffMs = recordTime.getTime() - deadlineTime.getTime();
                lateHours = diffMs / (1000 * 60 * 60); // Converter para horas decimais

                console.log(`⏰ ATRASO DETECTADO (${user.name}): ${lateHours.toFixed(2)}h (Meta: ${DEADLINE_HOUR.toString().padStart(2, '0')}:${DEADLINE_MINUTE.toString().padStart(2, '0')})`);
            }

            // Create new entry with CHECK_IN
            timeEntry = await prisma.timeEntry.create({
                data: {
                    userId: employeeId,
                    date: recordTime,
                    checkIn: recordTime,
                    checkOut: null,
                    status: isLate ? 'LATE' : 'PRESENT',
                    lateHours: isLate ? lateHours : 0,
                    notes: device ? `Registrado via ${device}` : 'Registrado via QR Code'
                },
                include: {
                    user: {
                        select: { name: true, employeeCode: true }
                    }
                }
            });
        } else {
            // CHECK_OUT: Find today's CHECK_IN and update it
            const startOfDay = new Date(recordTime);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(recordTime);
            endOfDay.setHours(23, 59, 59, 999);

            const existingEntry = await prisma.timeEntry.findFirst({
                where: {
                    userId: employeeId,
                    checkIn: {
                        gte: startOfDay,
                        lte: endOfDay
                    },
                    checkOut: null
                }
            });

            if (existingEntry) {
                // Calculate hours worked
                const checkInTime = new Date(existingEntry.checkIn);
                const checkOutTime = recordTime;
                const diffMs = checkOutTime.getTime() - checkInTime.getTime();
                const totalHours = diffMs / (1000 * 60 * 60); // Convert to hours

                // Update existing entry
                timeEntry = await prisma.timeEntry.update({
                    where: { id: existingEntry.id },
                    data: {
                        checkOut: recordTime,
                        totalHours,
                        notes: device ? `Saída via ${device}` : 'Saída via QR Code'
                    },
                    include: {
                        user: {
                            select: { name: true, employeeCode: true }
                        }
                    }
                });
            } else {
                // No CHECK_IN found - create standalone CHECK_OUT
                timeEntry = await prisma.timeEntry.create({
                    data: {
                        userId: employeeId,
                        date: recordTime,
                        checkIn: recordTime, // Same as checkout for standalone
                        checkOut: recordTime,
                        totalHours: 0,
                        status: 'PRESENT',
                        notes: 'CHECK_OUT sem CHECK_IN correspondente'
                    },
                    include: {
                        user: {
                            select: { name: true, employeeCode: true }
                        }
                    }
                });
            }
        }

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: employeeId,
                action: type === 'CHECK_IN' ? 'QR_CHECK_IN' : 'QR_CHECK_OUT',
                entity: 'TimeEntry',
                entityId: timeEntry.id,
                details: JSON.stringify({
                    timestamp: recordTime.toISOString(),
                    device: device || 'Unknown',
                    offline: recordTime < new Date(Date.now() - 60000) // More than 1 min ago = was offline
                })
            }
        });

        return NextResponse.json({
            success: true,
            message: type === 'CHECK_IN' ? 'Entrada registrada com sucesso' : 'Saída registrada com sucesso',
            entry: {
                id: timeEntry.id,
                employeeName: timeEntry.user.name,
                type,
                timestamp: recordTime.toISOString()
            }
        });

    } catch (error: any) {
        console.error('Error registering attendance:', error);

        return NextResponse.json({
            error: error.message || 'Internal Server Error',
            details: error.toString()
        }, { status: 500 });
    }
}
