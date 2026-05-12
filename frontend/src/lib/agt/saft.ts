
import { prisma } from '@/lib/prisma';
import { SystemConfig } from '@prisma/client';

export async function generateSaftXml(startDate: Date, endDate: Date) {
    const config = await prisma.systemConfig.findFirst();
    const company = config || {
        companyName: 'Empresa Demo',
        nif: '999999999',
        address: 'Luanda, Angola',
        email: 'geral@empresa.com',
        phone: '900000000'
    };

    const invoices = await prisma.invoice.findMany({
        where: {
            date: {
                gte: startDate,
                lte: endDate
            },
            status: { not: 'DRAFT' } // Only finalized invoices
        },
        include: {
            client: true,
            items: {
                include: { product: true }
            },
            transactions: true
        }
    }) as any[];

    // 1. HEADER
    const header = `
    <Header>
        <AuditFileVersion>1.01_01</AuditFileVersion>
        <CompanyID>${company.nif || '999999999'}</CompanyID>
        <TaxRegistrationNumber>${company.nif || '999999999'}</TaxRegistrationNumber>
        <TaxAccountingBasis>F</TaxAccountingBasis>
        <CompanyName>${escapeXml(company.companyName)}</CompanyName>
        <BusinessName>${escapeXml(company.companyName)}</BusinessName>
        <CompanyAddress>
            <AddressDetail>${escapeXml(company.address || 'Luanda')}</AddressDetail>
            <City>Luanda</City>
            <Country>AO</Country>
        </CompanyAddress>
        <FiscalYear>${startDate.getFullYear()}</FiscalYear>
        <StartDate>${startDate.toISOString().split('T')[0]}</StartDate>
        <EndDate>${endDate.toISOString().split('T')[0]}</EndDate>
        <CurrencyCode>AOA</CurrencyCode>
        <DateCreated>${new Date().toISOString().split('T')[0]}</DateCreated>
        <TaxEntity>Global</TaxEntity>
        <ProductCompanyTaxID>${company.nif || '999999999'}</ProductCompanyTaxID>
        <SoftwareValidationNumber>00/AGT/2025</SoftwareValidationNumber>
        <ProductID>GAPASOFT/GENERIC</ProductID>
        <ProductVersion>1.0.0</ProductVersion>
    </Header>`;

    // 2. MASTER FILES (Customers & Products)
    // Deduping logic would be needed for optimized XML, but for now we fetch all relevant
    const customers = await prisma.client.findMany();
    const products = await prisma.product.findMany();

    let customerXml = '';
    customers.forEach(c => {
        customerXml += `
        <Customer>
            <CustomerID>${c.id}</CustomerID>
            <AccountID>Desconhecido</AccountID>
            <CustomerTaxID>${c.nif || '999999999'}</CustomerTaxID>
            <CompanyName>${escapeXml(c.name)}</CompanyName>
            <BillingAddress>
                <AddressDetail>${escapeXml(c.address || 'Angola')}</AddressDetail>
                <City>Luanda</City>
                <Country>AO</Country>
            </BillingAddress>
            <SelfBillingIndicator>0</SelfBillingIndicator>
        </Customer>`;
    });

    let productXml = '';
    products.forEach(p => {
        productXml += `
        <Product>
            <ProductType>P</ProductType>
            <ProductCode>${escapeXml(p.code || p.id)}</ProductCode>
            <ProductGroup>${escapeXml(p.category || 'Geral')}</ProductGroup>
            <ProductDescription>${escapeXml(p.name)}</ProductDescription>
            <ProductNumberCode>${escapeXml(p.code || p.id)}</ProductNumberCode>
        </Product>`;
    });

    const masterFiles = `
    <MasterFiles>
        ${customerXml}
        ${productXml}
        <TaxTable>
            <TaxTableEntry>
                <TaxType>IVA</TaxType>
                <TaxCountryRegion>AO</TaxCountryRegion>
                <TaxCode>NOR</TaxCode>
                <Description>Taxa Normal</Description>
                <TaxPercentage>14.00</TaxPercentage>
            </TaxTableEntry>
        </TaxTable>
    </MasterFiles>`;

    // 3. SOURCE DOCUMENTS (Invoices)
    let invoicesXml = '';
    let totalDebit = 0;
    let totalCredit = 0;

    invoices.forEach(inv => {
        // Safe check for hash (required by SAFT)
        if (!inv.hash || !inv.invoiceNo) return;

        // Calculation summary of invoice
        const invoiceTotal = inv.total;
        totalCredit += invoiceTotal;

        let linesXml = '';
        inv.items.forEach((item: any, index: number) => {
            linesXml += `
            <Line>
                <LineNumber>${index + 1}</LineNumber>
                <ProductCode>${escapeXml(item.productId || 'SERV')}</ProductCode>
                <ProductDescription>${escapeXml(item.description)}</ProductDescription>
                <Quantity>${item.quantity}</Quantity>
                <UnitOfMeasure>Un</UnitOfMeasure>
                <UnitPrice>${item.unitPrice.toFixed(2)}</UnitPrice>
                <TaxPointDate>${inv.date.toISOString().split('T')[0]}</TaxPointDate>
                <Description>${escapeXml(item.description)}</Description>
                <CreditAmount>${item.total.toFixed(2)}</CreditAmount>
                <Tax>
                    <TaxType>IVA</TaxType>
                    <TaxCountryRegion>AO</TaxCountryRegion>
                    <TaxCode>NOR</TaxCode>
                    <TaxPercentage>14.00</TaxPercentage>
                </Tax>
                <SettlementAmount>0.00</SettlementAmount>
            </Line>`;
        });

        invoicesXml += `
        <Invoice>
            <InvoiceNo>${inv.invoiceNo}</InvoiceNo>
            <DocumentStatus>
                <InvoiceStatus>${inv.status === 'CANCELLED' ? 'A' : 'N'}</InvoiceStatus>
                <InvoiceStatusDate>${inv.updatedAt.toISOString()}</InvoiceStatusDate>
                <SourceID>${inv.userId || 'System'}</SourceID>
                <SourceBilling>${inv.sourceBilling || 'P'}</SourceBilling>
            </DocumentStatus>
            <Hash>${inv.hash}</Hash>
            <HashControl>${inv.hashControl}</HashControl>
            <Period>${inv.date.getMonth() + 1}</Period>
            <InvoiceDate>${inv.date.toISOString().split('T')[0]}</InvoiceDate>
            <InvoiceType>${inv.saftInvoiceType || 'FT'}</InvoiceType>
            <SpecialRegimes>
                <SelfBillingIndicator>0</SelfBillingIndicator>
                <CashVATSchemeIndicator>0</CashVATSchemeIndicator>
                <ThirdPartiesBillingIndicator>0</ThirdPartiesBillingIndicator>
            </SpecialRegimes>
            <SourceID>${inv.userId || 'System'}</SourceID>
            <SystemEntryDate>${inv.systemEntryDate.toISOString().split('.')[0]}</SystemEntryDate>
            <CustomerID>${inv.clientId || 'Consumidor Final'}</CustomerID>
            ${linesXml}
            <DocumentTotals>
                <TaxPayable>0.00</TaxPayable>
                <NetTotal>${invoiceTotal.toFixed(2)}</NetTotal>
                <GrossTotal>${invoiceTotal.toFixed(2)}</GrossTotal>
            </DocumentTotals>
        </Invoice>`;
    });

    const sourceDocuments = `
    <SourceDocuments>
        <SalesInvoices>
            <NumberOfEntries>${invoices.length}</NumberOfEntries>
            <TotalDebit>0.00</TotalDebit>
            <TotalCredit>${totalCredit.toFixed(2)}</TotalCredit>
            ${invoicesXml}
        </SalesInvoices>
    </SourceDocuments>`;

    // COMBINE
    return `<?xml version="1.0" encoding="Windows-1252"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
    ${header}
    ${masterFiles}
    ${sourceDocuments}
</AuditFile>`;
}

function escapeXml(unsafe: string): string {
    if (!unsafe) return '';
    return unsafe.replace(/[<>&'"]/g, (c) => {
        switch (c) {
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '&': return '&amp;';
            case '\'': return '&apos;';
            case '"': return '&quot;';
            default: return c;
        }
    });
}
