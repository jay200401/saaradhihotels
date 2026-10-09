import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';
import { Order } from '../api/orders';
import { PublicSettings } from '../api/settings';

const MAROON: [number, number, number] = [107, 19, 21];

export interface InvoiceCustomer {
  name: string;
  email?: string;
  phone?: string;
}

export const shortOrderId = (id: string) => id.slice(-8).toUpperCase();

function drawHeader(doc: jsPDF, settings?: PublicSettings) {
  const restaurantName = settings?.restaurantName ?? 'Saaradhi Restaurant & Banquets';
  doc.setFillColor(...MAROON);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(restaurantName, 14, 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const contactLine = [settings?.address, settings?.contactPhone, settings?.contactEmail].filter(Boolean).join('  ·  ');
  if (contactLine) doc.text(contactLine, 14, 23);
  doc.setTextColor(20, 20, 20);
}

function drawTotals(doc: jsPDF, startY: number, rows: [string, number][], grandTotal: number) {
  let y = startY;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  rows.forEach(([label, val]) => {
    doc.text(label, 140, y);
    doc.text(`${val < 0 ? '-' : ''}Rs. ${Math.abs(val)}`, 196, y, { align: 'right' });
    y += 6;
  });
  doc.setDrawColor(...MAROON);
  doc.line(140, y, 196, y);
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Grand Total', 140, y);
  doc.text(`Rs. ${grandTotal}`, 196, y, { align: 'right' });
  return y;
}

export function buildOrderInvoiceDoc(order: Order, customer: InvoiceCustomer, settings?: PublicSettings): jsPDF {
  const doc = new jsPDF();
  drawHeader(doc, settings);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('TAX INVOICE', 196, 40, { align: 'right' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${shortOrderId(order._id)}`, 14, 40);
  doc.text(`Date: ${dayjs(order.placedAt).format('DD MMM YYYY, hh:mm A')}`, 14, 46);
  doc.text(`Order type: ${order.orderType.replace('_', ' ')}`, 14, 52);
  doc.text(`Payment: ${order.paymentStatus}`, 14, 58);

  doc.text('Billed to:', 140, 40);
  doc.setFont('helvetica', 'bold');
  doc.text(customer.name || 'Guest', 140, 46);
  doc.setFont('helvetica', 'normal');
  let billedY = 52;
  if (customer.phone) { doc.text(customer.phone, 140, billedY); billedY += 6; }
  if (customer.email) { doc.text(customer.email, 140, billedY); }

  let tableStartY = 68;
  const address = order.deliveryDetails?.addressSnapshot;
  if (address) {
    const line = [address.label, address.line1, address.line2, address.city, address.state, address.pincode].filter(Boolean).join(', ');
    doc.text('Delivery address:', 14, 68);
    const wrapped = doc.splitTextToSize(line, 180) as string[];
    doc.text(wrapped, 14, 74);
    tableStartY = 74 + wrapped.length * 5 + 6;
  }

  autoTable(doc, {
    startY: tableStartY,
    head: [['Item', 'Qty', 'Unit Price', 'Total']],
    body: order.items.map((i) => [
      i.nameSnapshot + (i.variantSnapshot?.name ? ` (${i.variantSnapshot.name})` : ''),
      String(i.quantity),
      `Rs. ${i.unitPrice}`,
      `Rs. ${i.totalPrice}`,
    ]),
    headStyles: { fillColor: MAROON },
    styles: { fontSize: 9 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 8;
  const rows: [string, number][] = [['Subtotal', order.pricing.subTotal], ['Tax', order.pricing.tax]];
  if (order.pricing.serviceCharge) rows.push(['Service charge', order.pricing.serviceCharge]);
  if (order.pricing.packagingFee) rows.push(['Packaging', order.pricing.packagingFee]);
  if (order.pricing.deliveryFee) rows.push(['Delivery', order.pricing.deliveryFee]);
  if (order.pricing.discount) rows.push(['Discount', -order.pricing.discount]);
  drawTotals(doc, finalY, rows, order.pricing.grandTotal);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Thank you for dining with us!', 14, 285);

  return doc;
}

export function downloadOrderInvoice(order: Order, customer: InvoiceCustomer, settings?: PublicSettings) {
  buildOrderInvoiceDoc(order, customer, settings).save(`invoice-${shortOrderId(order._id)}.pdf`);
}

export function printOrderInvoice(order: Order, customer: InvoiceCustomer, settings?: PublicSettings) {
  const doc = buildOrderInvoiceDoc(order, customer, settings);
  doc.autoPrint();
  window.open(doc.output('bloburl').toString(), '_blank');
}
