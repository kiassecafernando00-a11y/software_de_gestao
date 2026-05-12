
import { generateSaftXml } from '../src/lib/agt/saft';
import fs from 'fs';

console.log("--- TESTING SAF-T XML GENERATOR ---");

async function run() {
    try {
        const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const end = new Date();

        console.log(`Generating SAF-T for period: ${start.toISOString()} to ${end.toISOString()}`);

        const xml = await generateSaftXml(start, end);

        console.log("✅ XML Generated successfully!");
        console.log("preview:");
        console.log(xml.substring(0, 500) + "...");

        // Log a sample Invoice section to check Hash
        const invoiceIdx = xml.indexOf('<Invoice>');
        if (invoiceIdx > -1) {
            const invoiceEnd = xml.indexOf('</Invoice>', invoiceIdx);
            console.log("\n--- INVOICE SAMPLE ---");
            console.log(xml.substring(invoiceIdx, invoiceEnd + 10));
        } else {
            console.log("\n⚠️ No invoices found in this period.");
        }

    } catch (e) {
        console.error("❌ ERROR:", e);
    }
}

run();
