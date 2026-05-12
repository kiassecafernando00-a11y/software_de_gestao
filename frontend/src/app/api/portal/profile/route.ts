import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                mobilePhone: true,
                address: true,
                jobTitle: true,
                birthDate: true,
                nif: true,
                identityCardNumber: true,
                bankDetails: true,
                photoUrl: true,
                status: true,
                createdAt: true
            }
        });

        return NextResponse.json(user);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await req.json();

        // Allowed fields for self-update (Contact info mostly)
        const allowedUpdates = {
            mobilePhone: body.mobilePhone,
            phone: body.phone,
            address: body.address,
            bankDetails: body.bankDetails, // Maybe require approval for this? validation?
            emailPersonal: body.emailPersonal
        };

        // Filter undefined
        const dataToUpdate: any = {};
        Object.keys(allowedUpdates).forEach(key => {
            // @ts-ignore
            if (allowedUpdates[key] !== undefined) dataToUpdate[key] = allowedUpdates[key];
        });

        const updatedUser = await prisma.user.update({
            where: { id: session.user.id },
            data: dataToUpdate
        });

        return NextResponse.json(updatedUser);

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
