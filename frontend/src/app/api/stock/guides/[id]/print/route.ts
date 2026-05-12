import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const guide = await prisma.transportGuide.findUnique({
            where: { id: id },
            include: {
                originWarehouse: true,
                destinationWarehouse: true,
                invoice: {
                    include: {
                        client: true,
                        items: true
                    }
                },
                branch: true
            }
        });

        if (!guide) {
            return new Response('Guia não encontrada', { status: 404 });
        }

        const company = await prisma.systemConfig.findFirst();

        // Gerar HTML para impressão A4
        const html = `
<!DOCTYPE html>
<html lang="pt">
<head>
    <meta charset="UTF-8">
    <title>Guia de Transporte ${guide.guideNo}</title>
    <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; color: #334155; line-height: 1.5; font-size: 11px; }
        .container { width: 180mm; margin: 0 auto; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 15px; margin-bottom: 20px; }
        .company-info h1 { margin: 0; font-size: 20px; color: #0f172a; }
        .company-info p { margin: 2px 0; }
        .doc-info { text-align: right; }
        .doc-info h2 { margin: 0; font-size: 18px; color: #0f172a; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-weight: bold; background: #f1f5f9; border: 1px solid #cbd5e1; margin-top: 5px; }
        
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
        .section-title { font-size: 9px; font-weight: bold; color: #64748b; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; margin-bottom: 8px; }
        
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th { text-align: left; padding: 10px; background: #f8fafc; border-bottom: 2px solid #e2e8f0; font-weight: bold; }
        td { padding: 10px; border-bottom: 1px solid #f1f5f9; }
        
        .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 9px; color: #94a3b8; }
        .signature { margin-top: 40px; display: grid; grid-template-columns: 1fr 1fr; gap: 50px; text-align: center; }
        .sig-box { border-top: 1px solid #334155; padding-top: 5px; margin-top: 40px; }
        
        .agt-footer { margin-top: 20px; font-family: monospace; font-size: 8px; text-align: left; }
        
        @media print {
            .no-print { display: none; }
            button { display: none; }
        }
    </style>
</head>
<body>
    <div class="no-print" style="position: fixed; top: 20px; right: 20px; display: flex; gap: 10px;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #0f172a; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">Imprimir Guia</button>
    </div>

    <div class="container">
        <div class="header">
            <div class="company-info">
                <h1>${company?.companyName || 'Sua Empresa'}</h1>
                <p>${company?.address || 'Endereço Indisponível'}</p>
                <p>NIF: ${company?.nif || '—'}</p>
                <p>Tel: ${company?.phone || '—'}</p>
            </div>
            <div class="doc-info">
                <h2>${guide.type === 'GT' ? 'Guia de Transporte' : 'Guia de Devolução'}</h2>
                <p>Documento Nº: <strong>${guide.guideNo}</strong></p>
                <p>Data: ${new Date(guide.date).toLocaleDateString('pt-AO')}</p>
                <div class="badge">Original</div>
            </div>
        </div>

        <div class="grid">
            <div>
                <div class="section-title">ITINERÁRIO</div>
                <p><strong>De:</strong> ${guide.originWarehouse?.name} (${guide.originWarehouse?.code})</p>
                <p><strong>Para:</strong> ${guide.destinationWarehouse?.name} (${guide.destinationWarehouse?.code})</p>
            </div>
            <div>
                <div class="section-title">MOTORISTA E VEÍCULO</div>
                <p><strong>Motorista:</strong> ${guide.driverName}</p>
                <p><strong>NIF/BI:</strong> ${guide.driverNif || '—'}</p>
                <p><strong>Matrícula:</strong> ${guide.vehiclePlate}</p>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Item / Descrição</th>
                    <th style="text-align: center;">Quantidade</th>
                    <th style="text-align: center;">Unidade</th>
                </tr>
            </thead>
            <tbody>
                ${guide.invoice?.items.map(item => `
                    <tr>
                        <td>${item.description}</td>
                        <td style="text-align: center;">${item.quantity}</td>
                        <td style="text-align: center;">UN</td>
                    </tr>
                `).join('') || `<tr><td colspan="3" style="text-align: center; color: #94a3b8;">Verificar fatura anexa: ${guide.invoice?.invoiceNo || '—'}</td></tr>`}
            </tbody>
        </table>

        ${guide.notes ? `
            <div style="margin-bottom: 30px;">
                <div class="section-title">OBSERVAÇÕES</div>
                <p>${guide.notes}</p>
            </div>
        ` : ''}

        <div class="signature">
            <div class="sig-box">Responsável pela Emissão</div>
            <div class="sig-box">Assinatura do Motorista</div>
        </div>

        <div class="agt-footer">
            <p>${guide.hash ? `<strong>Hash:</strong> ${guide.hash}` : ''}</p>
            <p><strong>Controlo AGT:</strong> ${guide.hashControl || '—'} | Software Validado nº 000/AGT/2025</p>
        </div>

        <div class="footer">
            <p>Processado por computador | Software de Gestão Pro</p>
        </div>
    </div>

    <script>
        // Auto-print if param is present
        if (new URLSearchParams(window.location.search).get('autoprint') === 'true') {
            window.onload = () => window.print();
        }
    </script>
</body>
</html>
        `;

        return new Response(html, {
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });

    } catch (error) {
        console.error(error);
        return new Response('Erro interno do servidor', { status: 500 });
    }
}
