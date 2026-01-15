import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateInvoice = (order) => {
    const doc = new jsPDF();

    // --- Config ---
    const companyName = "Vegir Mart";
    const companyAddress = "123, Green Valley, Tech Park, Bangalore, KA - 560100";
    const companyGST = "29ABCDE1234F1Z5";
    const companyPhone = "+91 98765 43210";
    const companyEmail = "support@vegirmart.com";

    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // --- Helper Functions ---
    const centerText = (text, y) => {
        const textWidth = doc.getStringUnitWidth(text) * doc.internal.getFontSize() / doc.internal.scaleFactor;
        const textOffset = (pageWidth - textWidth) / 2;
        doc.text(text, textOffset, y);
    };

    const drawLine = (y) => {
        doc.setLineWidth(0.5);
        doc.setDrawColor(200, 200, 200);
        doc.line(10, y, pageWidth - 10, y);
    };

    // --- Header ---
    doc.setFontSize(20);
    doc.setTextColor(37, 160, 69); // Primary Green
    doc.text(companyName, 10, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Original for Recipient", pageWidth - 50, 20);

    doc.setFontSize(12);
    doc.setTextColor(0);
    centerText("TAX INVOICE", 30);

    // Seller Details
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text(companyAddress, 10, 26);
    doc.text(`GSTIN: ${companyGST} | Phone: ${companyPhone} | Email: ${companyEmail}`, 10, 31);

    drawLine(35);

    // --- Invoice & Order Details (Grid Layout) ---
    const startY = 45;

    // Left Side: Order Info
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text("Invoice Details:", 10, startY);

    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(`Invoice No: INV-${order.id.split('-')[1] || '001'}`, 10, startY + 6);
    doc.text(`Invoice Date: ${new Date().toLocaleDateString()}`, 10, startY + 11);
    doc.text(`Order ID: ${order.id}`, 10, startY + 16);
    doc.text(`Order Date: ${order.date}`, 10, startY + 21);
    doc.text(`Payment Mode: ${order.payment}`, 10, startY + 26);

    // Right Side: Billing/Shipping
    doc.setTextColor(0);
    doc.setFontSize(10);
    doc.text("Billed To:", pageWidth / 2 + 10, startY);

    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(order.address?.name || "Customer", pageWidth / 2 + 10, startY + 6);
    // Wrap address text
    const addressLines = doc.splitTextToSize(
        `${order.address?.street || ''}, ${order.address?.city || ''}, ${order.address?.zip || ''}, India`,
        80
    );
    doc.text(addressLines, pageWidth / 2 + 10, startY + 11);

    // Optional: Buyer GST
    // doc.text(`GSTIN: NA`, pageWidth / 2 + 10, startY + 11 + (addressLines.length * 4));

    // --- Table ---
    const tableStartY = startY + 40;

    // Prepare Table Data
    const tableHead = [['#', 'Item', 'Qty', 'Unit', 'Price', 'Tax (5%)', 'Total']];
    const tableBody = order.items.map((item, index) => {
        const price = Number(item.price);
        const qty = Number(item.qty);
        // Assuming Price is inclusive of 5% Tax. 
        // Tax = Total - (Total / 1.05)
        const total = price * qty;
        const taxableValue = total / 1.05;
        const taxAmount = total - taxableValue;

        return [
            index + 1,
            item.name,
            qty,
            item.unit,
            `Rs. ${(price - (price - (price / 1.05))).toFixed(2)}`, // Base Rate
            `Rs. ${taxAmount.toFixed(2)}`,
            `Rs. ${total.toFixed(2)}`
        ];
    });

    doc.autoTable({
        startY: tableStartY,
        head: tableHead,
        body: tableBody,
        theme: 'grid',
        headStyles: { fillColor: [37, 160, 69], textColor: 255 }, // Green Header
        footStyles: { fillColor: [240, 240, 240], textColor: 0, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
            0: { cellWidth: 10 },
            1: { cellWidth: 'auto' },
            6: { halign: 'right' }
        }
    });

    // --- Summary Section ---
    const finalY = doc.lastAutoTable.finalY + 10;
    const summaryX = pageWidth - 70;

    doc.setFontSize(10);
    doc.text("Subtotal:", summaryX, finalY);
    doc.text(`Rs. ${(order.total / 1.05).toFixed(2)}`, pageWidth - 10, finalY, { align: 'right' });

    doc.text("CGST (2.5%):", summaryX, finalY + 6);
    doc.text(`Rs. ${(order.total - (order.total / 1.05)) / 2 .toFixed(2)}`, pageWidth - 10, finalY + 6, { align: 'right' });

    doc.text("SGST (2.5%):", summaryX, finalY + 12);
    doc.text(`Rs. ${(order.total - (order.total / 1.05)) / 2 .toFixed(2)}`, pageWidth - 10, finalY + 12, { align: 'right' });

    doc.text("Delivery Charges:", summaryX, finalY + 18);
    doc.text("Rs. 0.00", pageWidth - 10, finalY + 18, { align: 'right' }); // Free delivery logic

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Grand Total:", summaryX, finalY + 26);
    doc.text(`Rs. ${Number(order.total).toFixed(2)}`, pageWidth - 10, finalY + 26, { align: 'right' });

    // --- Footer ---
    const footerY = pageHeight - 30;
    drawLine(footerY);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);

    doc.text("Terms & Conditions:", 10, footerY + 5);
    doc.text("1. Goods once sold will not be taken back.", 10, footerY + 9);
    doc.text("2. Subject to Bangalore Jurisdiction.", 10, footerY + 13);

    doc.text("Authorized Signatory", pageWidth - 50, footerY + 15, { align: 'center' });
    doc.text("(Vegir Mart)", pageWidth - 50, footerY + 20, { align: 'center' });

    doc.setTextColor(150);
    centerText("This is a computer-generated invoice and does not require a physical signature.", pageHeight - 5);

    // --- Save ---
    doc.save(`Invoice_${order.id}.pdf`);
};
