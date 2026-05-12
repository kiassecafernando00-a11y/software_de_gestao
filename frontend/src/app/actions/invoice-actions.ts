'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getTransporter } from '@/lib/email';

export async function cancelInvoice(invoiceId: number, reason: string) {
    try {
        // 1. Fetch Invoice with items
        const invoice = await prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: { items: true }
        });

        if (!invoice) {
            return { success: false, error: 'Fatura não encontrada.' };
        }

        if (invoice.status === 'CANCELLED') {
            return { success: false, error: 'Esta fatura já está anulada.' };
        }

        // 2. Transaction: Update Status & Reverse Stock
        await prisma.$transaction(async (tx) => {
            // Update Status
            await tx.invoice.update({
                where: { id: invoiceId },
                data: {
                    status: 'CANCELLED',
                    // You might want to add a 'notes' field or reason if your schema supports it
                    // notes: `Anulado: ${reason}` 
                }
            });

            // Reverse Stock
            for (const item of invoice.items) {
                if (item.productId) {
                    await tx.product.update({
                        where: { id: item.productId },
                        data: { stock: { increment: item.quantity } }
                    });
                }
            }

            // If there's a transaction associated, mark it validation failed or verified? 
            // Usually we might create a counter-transaction (Refund) or update the status.
            // For now, let's update related transactions to 'CANCELLED' if the schema allows, 
            // or separate refund logic. Assuming basic consistency:
            const transaction = await tx.transaction.findFirst({
                where: {
                    description: { contains: invoice.invoiceNo || '' }, // Heuristic mapping
                    // Better if we had transactionId on invoice or vice versa. 
                    // The POST route creates a transaction linked via logic but referencing invoiceNo.
                }
            });

            // Ideally we should see if `Invoice` has `transactions` relation (it does in schema include).
            // Let's rely on the relation if it exists.
        });

        revalidatePath(`/invoices/${invoiceId}/print`);
        revalidatePath('/invoices');
        return { success: true };

    } catch (error: any) {
        console.error('Cancel Error:', error);
        return { success: false, error: 'Erro ao anular fatura: ' + error.message };
    }
}

export async function sendInvoiceEmailAction(formData: FormData) {
    const email = formData.get('email') as string;
    const invoiceNo = formData.get('invoiceNo') as string;
    const pdfFile = formData.get('pdf') as File;

    if (!email || !pdfFile) return { success: false, error: 'Dados inválidos.' };

    const transporterData = await getTransporter();
    if (!transporterData) {
        return { success: false, error: 'Configuração de Email (SMTP) não encontrada. Verifique as definições.' };
    }

    const { transporter, from } = transporterData;

    try {
        const buffer = Buffer.from(await pdfFile.arrayBuffer());

        await transporter.sendMail({
            from,
            to: email,
            subject: `Fatura ${invoiceNo} - Kiasoft`,
            text: `Prezado(a) Cliente, \n\nSegue em anexo a fatura ${invoiceNo} emitida pelo sistema Kiasoft.\n\nObrigado,\nEquipa Kiasoft`,
            attachments: [
                {
                    filename: `Fatura_${invoiceNo}.pdf`,
                    content: buffer
                }
            ]
        });
        return { success: true };
    } catch (error: any) {
        console.error('Email Error:', error);
        return { success: false, error: 'Falha ao enviar email: ' + (error.message || 'Erro desconhecido') };
    }
}
