import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';

const MAROON: [number, number, number] = [107, 19, 21];

export const shortId = (id: string) => id.slice(-8).toUpperCase();

interface SettingsLike {
  restaurantName?: string;
  address?: string;
  contactPhone?: string;
  contactEmail?: string;
}

function contactOf(entity: any): { name: string; email?: string; phone?: string } {
  if (entity.userId && typeof entity.userId === 'object') {
    return { name: entity.userId.name ?? 'Guest', email: entity.userId.email, phone: entity.userId.phone };
  }
  return { name: entity.guestName || 'Guest', phone: entity.guestPhone };
}

function drawHeader(doc: jsPDF, settings: SettingsLike | undefined, title: string) {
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
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 196, 40, { align: 'right' });
}

function drawTotals(doc: jsPDF, startY: number, rows: [string, number][], grandTotalLabel: string, grandTotal: number) {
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
  doc.text(grandTotalLabel, 140, y);
  doc.text(`Rs. ${grandTotal}`, 196, y, { align: 'right' });
}

export function buildOrderInvoiceDoc(order: any, settings?: SettingsLike): jsPDF {
  const doc = new jsPDF();
  drawHeader(doc, settings, 'TAX INVOICE');

  const customer = order.userId && typeof order.userId === 'object'
    ? { name: order.userId.name, email: order.userId.email, phone: order.userId.phone }
    : { name: 'Guest' };

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${shortId(order._id)}`, 14, 40);
  doc.text(`Date: ${dayjs(order.placedAt).format('DD MMM YYYY, hh:mm A')}`, 14, 46);
  doc.text(`Order type: ${String(order.orderType).replace('_', ' ')}`, 14, 52);
  doc.text(`Status: ${order.status} · Payment: ${order.paymentStatus}`, 14, 58);

  doc.text('Billed to:', 140, 40);
  doc.setFont('helvetica', 'bold');
  doc.text(customer.name || 'Guest', 140, 46);
  doc.setFont('helvetica', 'normal');
  let billedY = 52;
  if (customer.phone) { doc.text(customer.phone, 140, billedY); billedY += 6; }
  if (customer.email) doc.text(customer.email, 140, billedY);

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
    body: (order.items ?? []).map((i: any) => [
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
  drawTotals(doc, finalY, rows, 'Grand Total', order.pricing.grandTotal);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Thank you for dining with us!', 14, 285);

  return doc;
}

export function buildBookingInvoiceDoc(booking: any, settings?: SettingsLike): jsPDF {
  const doc = new jsPDF();
  drawHeader(doc, settings, 'BANQUET INVOICE');

  const customer = contactOf(booking);
  const hallName = booking.hallId?.name ?? 'Banquet Hall';

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${shortId(booking._id)}`, 14, 40);
  doc.text(`Event date: ${dayjs(booking.date).format('DD MMM YYYY')} · ${booking.timeSlotLabel}`, 14, 46);
  doc.text(`Venue: ${hallName}`, 14, 52);
  doc.text(`Status: ${booking.status} · Payment: ${booking.paymentStatus}`, 14, 58);

  doc.text('Billed to:', 140, 40);
  doc.setFont('helvetica', 'bold');
  doc.text(customer.name || 'Guest', 140, 46);
  doc.setFont('helvetica', 'normal');
  let billedY = 52;
  if (customer.phone) { doc.text(customer.phone, 140, billedY); billedY += 6; }
  if (customer.email) doc.text(customer.email, 140, billedY);

  const body: string[][] = [
    [`${booking.packageName} package (${booking.guestCount} guests)`, `Rs. ${booking.packageSnapshot?.perHeadPrice ?? ''}/head`, `Rs. ${(booking.packageSnapshot?.perHeadPrice ?? 0) * booking.guestCount}`],
  ];
  (booking.addOns ?? []).forEach((a: any) => body.push([a.name, '', `Rs. ${a.price}`]));

  autoTable(doc, {
    startY: 68,
    head: [['Description', 'Rate', 'Amount']],
    body,
    headStyles: { fillColor: MAROON },
    styles: { fontSize: 9 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 8;
  const rows: [string, number][] = [
    ['Total amount', booking.totalAmount],
    ['Advance required', booking.advanceAmount],
    ['Amount paid', booking.amountPaid ?? 0],
  ];
  const balanceDue = booking.totalAmount - (booking.amountPaid ?? 0);
  drawTotals(doc, finalY, rows, 'Balance Due', balanceDue);

  if (booking.packageSnapshot?.includedItems?.length) {
    let y = finalY + 34;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Package includes:', 14, y);
    doc.setFont('helvetica', 'normal');
    y += 5;
    const wrapped = doc.splitTextToSize(booking.packageSnapshot.includedItems.join(', '), 180) as string[];
    doc.text(wrapped, 14, y);
  }

  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Thank you for choosing us for your celebration!', 14, 285);

  return doc;
}

export function downloadOrderInvoice(order: any, settings?: SettingsLike) {
  buildOrderInvoiceDoc(order, settings).save(`invoice-${shortId(order._id)}.pdf`);
}

export function printOrderInvoice(order: any, settings?: SettingsLike) {
  const doc = buildOrderInvoiceDoc(order, settings);
  doc.autoPrint();
  window.open(doc.output('bloburl').toString(), '_blank');
}

export function downloadBookingInvoice(booking: any, settings?: SettingsLike) {
  buildBookingInvoiceDoc(booking, settings).save(`banquet-invoice-${shortId(booking._id)}.pdf`);
}

export function printBookingInvoice(booking: any, settings?: SettingsLike) {
  const doc = buildBookingInvoiceDoc(booking, settings);
  doc.autoPrint();
  window.open(doc.output('bloburl').toString(), '_blank');
}
