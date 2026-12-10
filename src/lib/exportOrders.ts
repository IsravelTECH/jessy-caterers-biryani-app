import { formatIndianPhone } from './phone';
import { getOrderBreakdown } from './pricing';

const HUB_NAMES: Record<string, string> = {
  A: 'Thirunindravur',
  B: 'Avadi',
  C: 'Padi',
  OTHER: 'Other',
};

function formatFulfillment(status: string): string {
  if (status === 'OUT_FOR_DELIVERY') return 'Ready to Pickup';
  if (status === 'CONFIRMED') return 'Confirmed';
  if (status === 'DELIVERED') return 'Picked Up';
  return status.replaceAll('_', ' ');
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportOrdersToExcel(orders: any[], filenamePrefix: string) {
  const headers = [
    'Order ID',
    'Hub',
    'Customer Name',
    'Phone',
    'Email',
    'Biryani Type',
    'Chicken Qty',
    'Mutton Qty',
    'Extra Chicken 65 (kg)',
    'Total Buckets',
    'Total Amount (INR)',
    'Breakdown',
    'Payment Method',
    'Payment Status',
    'Fulfillment',
    'Order Date',
  ];

  const rows = orders.map((o) => {
    const b = getOrderBreakdown(o);
    return [
      o.orderCode,
      HUB_NAMES[o.areaCode] || o.areaCode,
      o.customerName,
      formatIndianPhone(o.customerPhone),
      o.customerEmail || '',
      b.biryaniType,
      b.chickenQty,
      b.muttonQty,
      b.extraChicken65Kg,
      b.totalQty,
      b.totalAmount,
      b.formulaText,
      o.paymentMethod,
      o.paymentStatus,
      formatFulfillment(o.status),
      o.createdAt ? new Date(o.createdAt).toLocaleString('en-IN') : '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filenamePrefix}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportOrdersToPdf(orders: any[], reportTitle: string) {
  const win = window.open('', '_blank', 'width=1050,height=750');
  if (!win) {
    alert('Please allow pop-ups in your browser to download the PDF report.');
    return;
  }

  const totalBuckets = orders.reduce((sum, o) => sum + getOrderBreakdown(o).totalQty, 0);
  const totalChicken = orders.reduce((sum, o) => sum + getOrderBreakdown(o).chickenQty, 0);
  const totalMutton = orders.reduce((sum, o) => sum + getOrderBreakdown(o).muttonQty, 0);
  const totalAmount = orders.reduce((sum, o) => sum + getOrderBreakdown(o).totalAmount, 0);

  const tableRows = orders
    .map((o) => {
      const b = getOrderBreakdown(o);
      return `
        <tr>
          <td><strong>${escapeHtml(String(o.orderCode || ''))}</strong></td>
          <td>${escapeHtml(HUB_NAMES[o.areaCode] || String(o.areaCode || ''))}</td>
          <td>
            <strong>${escapeHtml(String(o.customerName || ''))}</strong><br />
            <span class="sub">${escapeHtml(formatIndianPhone(o.customerPhone))}</span>
          </td>
          <td>
            <strong>${escapeHtml(b.formulaText)}</strong><br />
            <span class="sub">${escapeHtml(b.label)}</span>
          </td>
          <td>${escapeHtml(String(o.paymentMethod || ''))} • <strong>${escapeHtml(String(o.paymentStatus || ''))}</strong></td>
          <td>${escapeHtml(formatFulfillment(String(o.status || '')))}</td>
        </tr>`;
    })
    .join('');

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(reportTitle)}</title>
    <style>
      body { font-family: Arial, Helvetica, sans-serif; color: #18181b; padding: 24px; }
      h1 { margin: 0 0 4px; font-size: 20px; color: #7f1d1d; }
      .meta { font-size: 12px; color: #52525b; margin-bottom: 16px; }
      .summary { display: flex; gap: 16px; margin-bottom: 18px; }
      .box { border: 1px solid #d4d4d8; border-radius: 8px; padding: 10px 14px; font-size: 12px; }
      .box strong { display: block; font-size: 16px; color: #18181b; margin-top: 2px; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th { background: #7f1d1d; color: #ffffff; text-align: left; padding: 8px; }
      td { border-bottom: 1px solid #e4e4e7; padding: 8px; vertical-align: top; }
      tr:nth-child(even) { background: #fafafa; }
      .sub { color: #52525b; font-size: 10px; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>
    <h1>Jessy Caterers — ${escapeHtml(reportTitle)}</h1>
    <div class="meta">Generated on ${escapeHtml(new Date().toLocaleString('en-IN'))} • Pickup Only (After 25.12.2026 11:30 AM)</div>
    <div class="summary">
      <div class="box">Total Orders<strong>${orders.length}</strong></div>
      <div class="box">Chicken Buckets<strong>${totalChicken.toLocaleString('en-IN')}</strong></div>
      <div class="box">Mutton Buckets<strong>${totalMutton.toLocaleString('en-IN')}</strong></div>
      <div class="box">Total Buckets<strong>${totalBuckets.toLocaleString('en-IN')}</strong></div>
      <div class="box">Total Amount<strong>₹${totalAmount.toLocaleString('en-IN')}</strong></div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Hub</th>
          <th>Customer</th>
          <th>Buckets &amp; Calculation</th>
          <th>Payment</th>
          <th>Fulfillment</th>
        </tr>
      </thead>
      <tbody>${tableRows}</tbody>
    </table>
    <script>
      window.onload = function () { window.print(); };
    </script>
  </body>
  </html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
