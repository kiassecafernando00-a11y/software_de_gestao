import { prisma } from "@/lib/prisma";

// Utility to format Date to SAF-T (YYYY-MM-DD or YYYY-MM-DDThh:mm:ss)
const formatDate = (date: Date) => date.toISOString().split('T')[0];
const formatDateTime = (date: Date) => date.toISOString().split('.')[0];

// Utility to replace special XML characters
const escapeXml = (unsafe: string | null | undefined) => {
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
};

export async function generateSaftXml(startDate: Date, endDate: Date, companySettings: any) {

    // 1. Fetch Data
    const clients = await prisma.client.findMany();
    const products = await prisma.product.findMany();
    const services = await prisma.service.findMany();
    const invoices = await prisma.invoice.findMany({
        where: {
            date: { gte: startDate, lte: endDate }
        },
        include: { items: true, client: true, user: true }
    });

    // 2. Build XML Sections

    // HEADER
    const header = `
    <Header>
        <AuditFileVersion>1.01_01</AuditFileVersion>
        <CompanyID>${escapeXml(companySettings.taxRegistrationNumber || 'N/A')}</CompanyID>
        <TaxRegistrationNumber>${escapeXml(companySettings.nif || companySettings.taxRegistrationNumber || 'N/A')}</TaxRegistrationNumber>
        <TaxAccountingBasis>F</TaxAccountingBasis>
        <CompanyName>${escapeXml(companySettings.companyName)}</CompanyName>
        <CompanyAddress>
            <AddressDetail>${escapeXml(companySettings.address || 'Angola')}</AddressDetail>
            <City>${escapeXml(companySettings.province || 'Luanda')}</City>
            <PostalCode>1000</PostalCode>
            <Country>AO</Country>
        </CompanyAddress>
        <FiscalYear>${startDate.getFullYear()}</FiscalYear>
        <StartDate>${formatDate(startDate)}</StartDate>
        <EndDate>${formatDate(endDate)}</EndDate>
        <CurrencyCode>${companySettings.currency || 'AOA'}</CurrencyCode>
        <DateCreated>${formatDate(new Date())}</DateCreated>
        <TaxEntity>Global</TaxEntity>
        <ProductCompanyTaxID>${escapeXml(companySettings.taxRegistrationNumber || 'N/A')}</ProductCompanyTaxID>
        <SoftwareCertificateNumber>0</SoftwareCertificateNumber>
        <ProductID>MundoCriat/Gestao</ProductID>
        <ProductVersion>1.0.0</ProductVersion>
    </Header>`;

    // MASTER FILES - Customer
    const customerXml = clients.map(client => `
        <Customer>
            <CustomerID>${escapeXml(client.id)}</CustomerID>
            <AccountID>${escapeXml(client.accountId || 'Desconhecido')}</AccountID>
            <CustomerTaxID>${escapeXml(client.nif || '999999999')}</CustomerTaxID>
            <CompanyName>${escapeXml(client.name)}</CompanyName>
            <BillingAddress>
                <AddressDetail>${escapeXml(client.address || 'Angola')}</AddressDetail>
                <City>Angola</City>
                <PostalCode>1000</PostalCode>
                <Country>AO</Country>
            </BillingAddress>
            <SelfBillingIndicator>${client.selfBillingIndicator}</SelfBillingIndicator>
        </Customer>
    `).join('');

    // MASTER FILES - Product
    const allItems = [...products.map(p => ({ ...p, type: 'P' })), ...services.map(s => ({ ...s, type: 'S' }))];
    const productXml = allItems.map(item => `
        <Product>
            <ProductType>${item.type}</ProductType>
            <ProductCode>${escapeXml(item.code || item.id)}</ProductCode>
            <ProductGroup>${escapeXml(item.category || 'Geral')}</ProductGroup>
            <ProductDescription>${escapeXml(item.name)}</ProductDescription>
            <ProductNumberCode>${escapeXml(item.code || item.id)}</ProductNumberCode>
        </Product>
    `).join('');

    // MASTER FILES - TaxTable (Simplified for now, assumes standard or exempt)
    // In a real scenario, we need to list all used taxes unique entries.
    // For now, hardcode standard IVA and Exempt
    const taxTableXml = `
        <TaxTable>
            <TaxTableEntry>
                <TaxType>IVA</TaxType>
                <TaxCountryRegion>AO</TaxCountryRegion>
                <TaxCode>NOR</TaxCode>
                <Description>Taxa Normal</Description>
                <TaxPercentage>${companySettings.taxRate || 14}</TaxPercentage>
            </TaxTableEntry>
            <TaxTableEntry>
                <TaxType>NS</TaxType>
                <TaxCountryRegion>AO</TaxCountryRegion>
                <TaxCode>NS</TaxCode>
                <Description>Isento</Description>
                <TaxPercentage>0</TaxPercentage>
            </TaxTableEntry>
        </TaxTable>
    `;

    // SOURCE DOCUMENTS - SalesInvoices
    const invoicesXml = invoices.map(inv => {
        const lines = inv.items.map((item, idx) => {
            // Calculate tax breakdown for this line
            const taxPercentage = item.taxRate || companySettings.taxRate || 14;
            const taxCode = taxPercentage === 0 ? 'NS' : 'NOR'; // NS = Not Subject, NOR = Normal

            return `
            <Line>
                <LineNumber>${idx + 1}</LineNumber>
                <ProductCode>${escapeXml(item.productId || item.serviceId || 'MISC')}</ProductCode>
                <ProductDescription>${escapeXml(item.description)}</ProductDescription>
                <Quantity>${item.quantity}</Quantity>
                <UnitOfMeasure>Un</UnitOfMeasure>
                <UnitPrice>${item.unitPrice.toFixed(2)}</UnitPrice>
                <TaxPointDate>${formatDate(inv.date)}</TaxPointDate>
                <Description>${escapeXml(item.description)}</Description>
                <CreditAmount>${item.total.toFixed(2)}</CreditAmount>
                <Tax>
                    <TaxType>IVA</TaxType>
                    <TaxCountryRegion>AO</TaxCountryRegion>
                    <TaxCode>${taxCode}</TaxCode>
                    <TaxPercentage>${taxPercentage.toFixed(2)}</TaxPercentage>
                </Tax>
                <TaxExemptionReason>${taxPercentage === 0 ? 'M02 - Isento' : ''}</TaxExemptionReason>
                <SettlementAmount>${item.discount || 0}</SettlementAmount>
            </Line>
        `;
        }).join('');

        return `
        <Invoice>
            <InvoiceNo>${escapeXml(inv.invoiceNo || 'N/A')}</InvoiceNo>
            <DocumentStatus>
                <InvoiceStatus>${inv.status === 'CANCELLED' ? 'A' : 'N'}</InvoiceStatus>
                <InvoiceStatusDate>${formatDateTime(inv.updatedAt)}</InvoiceStatusDate>
                <SourceID>${escapeXml(inv.userId || 'System')}</SourceID>
                <SourceBilling>P</SourceBilling>
            </DocumentStatus>
            <Hash>${escapeXml(inv.hash || '0')}</Hash>
            <HashControl>${escapeXml(inv.hashControl || '1')}</HashControl>
            <Period>${inv.date.getMonth() + 1}</Period>
            <InvoiceDate>${formatDate(inv.date)}</InvoiceDate>
            <InvoiceType>${inv.saftInvoiceType}</InvoiceType>
            <SpecialRegime>${inv.saftSpecialRegime || ''}</SpecialRegime>
            <SourceID>${escapeXml(inv.userId || 'System')}</SourceID>
            <SystemEntryDate>${formatDateTime(inv.systemEntryDate)}</SystemEntryDate>
            <CustomerID>${escapeXml(inv.clientId)}</CustomerID>
            ${lines}
            <DocumentTotals>
                <TaxPayable>${(inv.taxAmount || 0).toFixed(2)}</TaxPayable>
                <NetTotal>${(inv.taxBase || inv.total).toFixed(2)}</NetTotal>
                <GrossTotal>${inv.total.toFixed(2)}</GrossTotal>
            </DocumentTotals>
        </Invoice>
        `;
    }).join('');

    // WRAPPING IT UP
    return `<?xml version="1.0" encoding="windows-1252"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
    ${header}
    <MasterFiles>
        ${customerXml}
        ${productXml}
        ${taxTableXml}
    </MasterFiles>
    <SourceDocuments>
        <SalesInvoices>
            <NumberOfEntries>${invoices.length}</NumberOfEntries>
            <TotalDebit>0.00</TotalDebit>
            <TotalCredit>${invoices.reduce((acc, curr) => acc + curr.total, 0).toFixed(2)}</TotalCredit>
            ${invoicesXml}
        </SalesInvoices>
    </SourceDocuments>
</AuditFile>`;
}
