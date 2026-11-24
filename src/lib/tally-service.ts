import prisma from './prisma';

export class TallyService {
  /**
   * Generates standard Tally ERP 9 / Prime compatible XML
   * for importing Sales Vouchers into Tally.
   */
  static async generateSalesVoucherXML(startDate?: Date, endDate?: Date): Promise<string> {
    const whereClause: any = { status: { not: 'CANCELLED' } };
    if (startDate || endDate) {
      whereClause.invoiceDate = {};
      if (startDate) whereClause.invoiceDate.gte = startDate;
      if (endDate) whereClause.invoiceDate.lte = endDate;
    }

    const invoices = await prisma.invoice.findMany({
      where: whereClause,
      include: {
        customer: true,
        items: {
          include: { item: true },
        },
      },
      orderBy: { invoiceDate: 'asc' },
    });

    const formatTallyDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}${month}${day}`;
    };

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>Factory Unit - Tamil Nadu</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
`;

    for (const inv of invoices) {
      const dateStr = formatTallyDate(inv.invoiceDate);
      const isInterState = inv.placeOfSupply.startsWith('29') || inv.igstAmount > 0;

      xml += `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Accounting Voucher View">
            <DATE>${dateStr}</DATE>
            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${inv.invoiceNumber}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${inv.customer.name}</PARTYLEDGERNAME>
            <NARRATION>Tax Invoice ${inv.invoiceNumber} to ${inv.customer.name}</NARRATION>
            
            <!-- Debtor Entry (Total Amount) -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${inv.customer.name}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-${inv.totalAmount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>

            <!-- Sales Account (Taxable Value) -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Sales - GST 5%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${inv.taxableValue.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
`;

      if (!isInterState) {
        if (inv.cgstAmount > 0) {
          xml += `            <!-- CGST Output -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Output CGST 2.5%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${inv.cgstAmount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
`;
        }
        if (inv.sgstAmount > 0) {
          xml += `            <!-- SGST Output -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Output SGST 2.5%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${inv.sgstAmount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
`;
        }
      } else {
        if (inv.igstAmount > 0) {
          xml += `            <!-- IGST Output -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Output IGST 5%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${inv.igstAmount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
`;
        }
      }

      xml += `          </VOUCHER>
        </TALLYMESSAGE>
`;
    }

    xml += `      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

    return xml;
  }
}
