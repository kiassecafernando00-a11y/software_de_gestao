// Este utilitário processa faturas, recibos e notas das BD (Prisma) e converte-os
// para a estrutura legal XML (Standard Audit File for Tax Purposes - Angolan Version)

import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';

export async function generateSAFT(year: number, month: number, userId: string) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    // 1. Obter Empresa Logada das configurações reais
    const config = await prisma.systemConfig.findFirst();

    const company = {
        name: config?.companyName || 'EMPRESA NÃO CONFIGURADA',
        nif: config?.nif || '999999999',
        address: config?.address || 'DESCONHECIDO',
        city: config?.province || 'Luanda',
        country: config?.country || 'AO',
        email: config?.email || '',
        website: '',
        certificationNumber: config?.certificationNumber || 'VALIDAÇÃO EM CURSO'
    };

    // 2. Extrair Entidades (Clientes c/ faturas no período)
    const clients = await prisma.client.findMany({
        where: {
            invoices: {
                some: { date: { gte: startDate, lte: endDate } }
            }
        }
    });

    // 3. Extrair Faturas e Impostos no período
    const invoices = await prisma.invoice.findMany({
        where: { date: { gte: startDate, lte: endDate } },
        include: {
            client: true,
            items: {
                include: { product: true }
            }
        }
    });

    // 4. Estrutura do XML 
    // NOTA: versão simplificada para este cenário, um SAFT real tem centenas de nós
    let xml = `<?xml version="1.0" encoding="Windows-1252"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01">
    <Header>
        <AuditFileVersion>1.01_01</AuditFileVersion>
        <CompanyID>${company.nif}</CompanyID>
        <TaxRegistrationNumber>${company.nif}</TaxRegistrationNumber>
        <TaxAccountingBasis>F</TaxAccountingBasis>
        <CompanyName>${company.name}</CompanyName>
        <BusinessName>${company.name}</BusinessName>
        <CompanyAddress>
            <Detail>${company.address}</Detail>
            <City>${company.city}</City>
            <Country>${company.country}</Country>
        </CompanyAddress>
        <FiscalYear>${year}</FiscalYear>
        <StartDate>${format(startDate, 'yyyy-MM-dd')}</StartDate>
        <EndDate>${format(endDate, 'yyyy-MM-dd')}</EndDate>
        <CurrencyCode>AOA</CurrencyCode>
        <DateCreated>${format(new Date(), 'yyyy-MM-dd')}</DateCreated>
        <TaxEntity>Global</TaxEntity>
        <ProductCompanyTaxID>${company.nif}</ProductCompanyTaxID>
        <SoftwareCertificateNumber>${company.certificationNumber}</SoftwareCertificateNumber>
        <ProductID>Mundo Gestão ERP/MUNDO CRIAT</ProductID>
        <ProductVersion>1.0.0</ProductVersion>
    </Header>
    <MasterFiles>
        <Customer>
            ${clients.map(c => `
            <CustomerID>${c.id}</CustomerID>
            <AccountID>Desconhecido</AccountID>
            <CustomerTaxID>${c.nif || '999999999'}</CustomerTaxID>
            <CompanyName>${c.name}</CompanyName>
            <BillingAddress>
                <Detail>${c.address || 'Desconhecido'}</Detail>
                <City>Luanda</City>
                <Country>AO</Country>
            </BillingAddress>
            `).join('')}
        </Customer>
    </MasterFiles>
    <SourceDocuments>
        <SalesInvoices>
            <NumberOfEntries>${invoices.length}</NumberOfEntries>
            <TotalDebit>0.00</TotalDebit>
            <TotalCredit>${invoices.reduce((sum, inv) => sum + inv.total, 0).toFixed(2)}</TotalCredit>
            ${invoices.map(inv => `
            <Invoice>
                <InvoiceNo>${inv.invoiceNo || `FT ${year}/${inv.id}`}</InvoiceNo>
                <ATCUD>0</ATCUD>
                <DocumentStatus>
                    <InvoiceStatus>N</InvoiceStatus>
                    <InvoiceStatusDate>${format(inv.date, "yyyy-MM-dd'T'HH:mm:ss")}</InvoiceStatusDate>
                    <SourceID>admin</SourceID>
                    <SourceBilling>P</SourceBilling>
                </DocumentStatus>
                <Hash>${inv.hash || '0'}</Hash>
                <HashControl>1</HashControl>
                <Period>${month}</Period>
                <InvoiceDate>${format(inv.date, 'yyyy-MM-dd')}</InvoiceDate>
                <InvoiceType>FT</InvoiceType>
                <SelfBillingIndicator>0</SelfBillingIndicator>
                <SystemEntryDate>${format(inv.createdAt, "yyyy-MM-dd'T'HH:mm:ss")}</SystemEntryDate>
                <CustomerID>${inv.clientId || '999999999'}</CustomerID>
                <DocumentTotals>
                    <TaxPayable>${inv.taxAmount.toFixed(2)}</TaxPayable>
                    <NetTotal>${inv.taxBase.toFixed(2)}</NetTotal>
                    <GrossTotal>${inv.total.toFixed(2)}</GrossTotal>
                </DocumentTotals>
            </Invoice>
            `).join('')}
        </SalesInvoices>
    </SourceDocuments>
</AuditFile>`;

    // Store in historical record
    const historyRecord = await prisma.sAFTHistory.create({
        data: {
            userId: userId,
            type: 'MONTHLY',
            startDate: startDate,
            endDate: endDate,
            fileName: `SAFT_${year}_${month}.xml`,
            fileSize: Buffer.byteLength(xml, 'utf-8')
        }
    });

    return { xml, record: historyRecord };
}
