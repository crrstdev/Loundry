import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { safePdfFileName, sha256Hex } from './security.ts';
import type {
  ChecklistApprovalRecord,
  ChecklistItemRecord,
  OrderRecord,
  PickupChecklistRecord,
  PublicCourierRecord,
} from './store.ts';

export interface ChecklistPdfPayload {
  order: OrderRecord;
  courier: PublicCourierRecord;
  checklist: PickupChecklistRecord;
  items: ChecklistItemRecord[];
  approval?: ChecklistApprovalRecord | null;
  verifyUrl: string;
}

export interface GeneratedPdfResult {
  buffer: Buffer;
  fileName: string;
  fileHash: string;
}

function dataUrlToBuffer(dataUrl: string): Buffer | null {
  try {
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
    if (!match) return null;
    if (match[1] === 'webp') return null; // pdfkit embeds PNG/JPEG natively
    return Buffer.from(match[2], 'base64');
  } catch {
    return null;
  }
}

function formatDateId(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) + ' WIB';
}

const PURPLE = '#32143F';
const LAVENDER = '#EFE8FC';
const PEACH = '#FFC3A5';
const MUTED = '#5F4B6B';
const BORDER = '#DDD2EC';

export async function generateChecklistPdf(
  payload: ChecklistPdfPayload
): Promise<GeneratedPdfResult> {
  const { order, courier, checklist, items, approval, verifyUrl } = payload;

  const qrBuffer = await QRCode.toBuffer(verifyUrl, {
    width: 120,
    margin: 1,
    color: {
      dark: PURPLE,
      light: '#FFFFFF',
    },
  });

  const buffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 42,
      bufferPages: true,
      info: {
        Title: `Bukti Serah Terima Barang Laundry - ${order.orderId}`,
        Author: 'PickupMe Laundry Malang Kota',
        Subject: `Checklist ${checklist.checklistNumber}`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width - 84;
    const left = 42;

    // Header Band
    doc.roundedRect(left, 36, pageWidth, 74, 12).fill(PURPLE);
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(17)
      .text('PickupMe Laundry', left + 18, 50);
    doc
      .fillColor(PEACH)
      .font('Helvetica')
      .fontSize(9.5)
      .text('pickupmelaundry.my.id  ·  Layanan Antar-Jemput Malang Kota', left + 18, 72);
    doc
      .fillColor('#DCCCF5')
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(checklist.documentCode, left + pageWidth - 210, 52, { width: 192, align: 'right' });
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica')
      .fontSize(8.5)
      .text(
        checklist.status === 'PICKUP_CONFIRMED'
          ? 'STATUS: SERAH TERIMA DIKONFIRMASI'
          : checklist.status === 'SUBMITTED'
          ? 'STATUS: MENUNGGU KONFIRMASI'
          : 'STATUS: DRAFT CHECKLIST',
        left + pageWidth - 220,
        70,
        { width: 202, align: 'right' }
      );

    // Title
    let y = 128;
    doc
      .fillColor(PURPLE)
      .font('Helvetica-Bold')
      .fontSize(14)
      .text('BUKTI SERAH TERIMA BARANG LAUNDRY', left, y, { align: 'center', width: pageWidth });
    y += 20;
    doc
      .fillColor(MUTED)
      .font('Helvetica')
      .fontSize(9)
      .text(`Nomor Checklist: ${checklist.checklistNumber}   |   ID Pesanan: ${order.orderId}`, left, y, {
        align: 'center',
        width: pageWidth,
      });

    // Transaction Details Box
    y += 22;
    doc.roundedRect(left, y, pageWidth, 92, 8).fillAndStroke(LAVENDER, BORDER);
    const col1X = left + 14;
    const col2X = left + pageWidth / 2 + 8;

    const drawMeta = (label: string, val: string, x: number, rowY: number, width: number) => {
      doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(7.5).text(label.toUpperCase(), x, rowY);
      doc.fillColor(PURPLE).font('Helvetica').fontSize(9.5).text(val || '-', x, rowY + 10, { width });
    };

    drawMeta('Nama Pelanggan', order.customerName, col1X, y + 10, pageWidth / 2 - 26);
    drawMeta('Layanan', order.serviceName, col2X, y + 10, pageWidth / 2 - 24);
    drawMeta(
      'Wilayah / Alamat',
      `${order.district}${order.subdistrict ? `, ${order.subdistrict}` : ''} — ${order.customerAddress}`,
      col1X,
      y + 38,
      pageWidth / 2 - 26
    );
    drawMeta('Kurir PickupMe', `${courier.fullName} (${courier.licensePlate})`, col2X, y + 38, pageWidth / 2 - 24);
    drawMeta('Jadwal Jemput', `${order.pickupDate || '-'} ${order.pickupSlot || ''}`.trim(), col1X, y + 66, pageWidth / 2 - 26);
    drawMeta(
      'Waktu Konfirmasi',
      checklist.confirmedAt ? formatDateId(checklist.confirmedAt) : 'Belum dikonfirmasi',
      col2X,
      y + 66,
      pageWidth / 2 - 24
    );

    // Table Header
    y += 110;
    const colWidths = [28, 128, 56, 120, pageWidth - 332];
    const headers = ['No', 'Kategori Barang', 'Jumlah', 'Kondisi Barang', 'Catatan'];

    const drawTableHeader = (headerY: number) => {
      doc.rect(left, headerY, pageWidth, 24).fill(PURPLE);
      let hx = left;
      headers.forEach((h, i) => {
        doc
          .fillColor('#FFFFFF')
          .font('Helvetica-Bold')
          .fontSize(8.5)
          .text(h, hx + 6, headerY + 7, {
            width: colWidths[i] - 12,
            align: i === 2 || i === 0 ? 'center' : 'left',
          });
        hx += colWidths[i];
      });
    };

    drawTableHeader(y);
    y += 24;

    const visibleItems = items.length > 0 ? items : [];
    visibleItems.forEach((item, idx) => {
      if (y > doc.page.height - 170) {
        doc.addPage();
        y = 48;
        drawTableHeader(y);
        y += 24;
      }
      const rowHeight = 22;
      if (idx % 2 === 1) {
        doc.rect(left, y, pageWidth, rowHeight).fill('#FAF8FD');
      }
      doc.rect(left, y, pageWidth, rowHeight).strokeColor(BORDER).lineWidth(0.5).stroke();

      let rx = left;
      const cells = [
        String(idx + 1),
        item.category,
        `${item.quantity} pcs`,
        item.condition || '-',
        item.notes || '-',
      ];
      cells.forEach((val, i) => {
        doc
          .fillColor(PURPLE)
          .font(i === 1 ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(8.5)
          .text(val, rx + 6, y + 6, {
            width: colWidths[i] - 12,
            align: i === 2 || i === 0 ? 'center' : 'left',
            ellipsis: true,
            height: 12,
          });
        rx += colWidths[i];
      });
      y += rowHeight;
    });

    // Total Row
    doc.rect(left, y, pageWidth, 25).fill(PEACH);
    doc
      .fillColor(PURPLE)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('TOTAL KESELURUHAN BARANG', left + 10, y + 7, { width: 150 });
    doc
      .fillColor(PURPLE)
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(`${checklist.totalPieces} pcs`, left + colWidths[0] + colWidths[1], y + 7, {
        width: colWidths[2],
        align: 'center',
      });
    y += 38;

    // Special Inspection Section
    if (y > doc.page.height - 220) {
      doc.addPage();
      y = 48;
    }

    doc.fillColor(PURPLE).font('Helvetica-Bold').fontSize(10).text('Pemeriksaan Khusus', left, y);
    y += 14;
    doc.roundedRect(left, y, pageWidth, 86, 8).fillAndStroke('#FFFFFF', BORDER);

    const boolLabel = (v: boolean) => (v ? 'Ya' : 'Tidak');
    const checks = [
      `1. Terdapat pakaian berisiko luntur: ${boolLabel(checklist.hasBleedingRisk)}${checklist.hasBleedingRisk ? ' (PERINGATAN: Pisahkan proses pencucian)' : ''}`,
      `2. Pakaian berisiko sudah dipisahkan dalam kantong khusus: ${boolLabel(checklist.separatedByRisk)}`,
      `3. Terdapat kerusakan / noda awal sebelum dicuci: ${boolLabel(checklist.hasPriorDamage)}`,
      `4. Terdapat permintaan penanganan khusus pelanggan: ${boolLabel(checklist.hasSpecialRequest)}`,
    ];
    let cy = y + 9;
    checks.forEach((line, idx) => {
      doc
        .fillColor(idx === 0 && checklist.hasBleedingRisk ? '#9B1C1C' : PURPLE)
        .font(idx === 0 && checklist.hasBleedingRisk ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(8.5)
        .text(line, left + 12, cy, { width: pageWidth - 24 });
      cy += 14;
    });
    doc
      .fillColor(MUTED)
      .font('Helvetica')
      .fontSize(8.2)
      .text(`Catatan Tambahan: ${checklist.inspectionNotes || '-'}`, left + 12, cy + 2, {
        width: pageWidth - 24,
        height: 22,
        ellipsis: true,
      });

    y += 102;

    // Signature & QR Code Block
    if (y > doc.page.height - 175) {
      doc.addPage();
      y = 48;
    }

    const sigBoxW = pageWidth - 150;
    doc.roundedRect(left, y, sigBoxW, 114, 8).fillAndStroke('#FAF8FD', BORDER);
    doc
      .fillColor(PURPLE)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('Persetujuan Digital Pelanggan', left + 12, y + 10);

    if (approval) {
      doc
        .fillColor(MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text(`Disetujui oleh: ${approval.approverName}`, left + 12, y + 25);
      doc.text(`Waktu: ${formatDateId(approval.approvedAt)}`, left + 12, y + 36);
      doc.text(`Hash Tanda Tangan: ${approval.signatureHash.slice(0, 20)}...`, left + 12, y + 47);

      const sigBuf = approval.signatureDataUrl ? dataUrlToBuffer(approval.signatureDataUrl) : null;
      if (sigBuf) {
        try {
          doc.image(sigBuf, left + 12, y + 60, { fit: [150, 44] });
        } catch {
          doc.fillColor(MUTED).fontSize(8).text('[Tanda tangan digital terverifikasi]', left + 12, y + 74);
        }
      } else {
        doc.fillColor(MUTED).fontSize(8).text('[Persetujuan digital terverifikasi]', left + 12, y + 74);
      }
    } else {
      doc
        .fillColor(MUTED)
        .font('Helvetica')
        .fontSize(8.5)
        .text('Menunggu tanda tangan digital & konfirmasi pelanggan.', left + 12, y + 46);
    }

    // QR Verification Box
    const qrBoxX = left + sigBoxW + 12;
    const qrBoxW = 138;
    doc.roundedRect(qrBoxX, y, qrBoxW, 114, 8).fillAndStroke('#FFFFFF', BORDER);
    doc.image(qrBuffer, qrBoxX + 31, y + 8, { width: 76, height: 76 });
    doc
      .fillColor(PURPLE)
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .text('VERIFIKASI KEASLIAN QR', qrBoxX + 6, y + 86, { width: qrBoxW - 12, align: 'center' });
    doc
      .fillColor(MUTED)
      .font('Helvetica')
      .fontSize(6.8)
      .text('Tanpa data pribadi pelanggan', qrBoxX + 6, y + 96, { width: qrBoxW - 12, align: 'center' });

    // Footer on every page
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const footerY = doc.page.height - 34;
      doc
        .moveTo(left, footerY - 8)
        .lineTo(left + pageWidth, footerY - 8)
        .strokeColor(BORDER)
        .lineWidth(0.5)
        .stroke();
      doc
        .fillColor(MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text(
          'PickupMe Laundry · Malang Kota · WhatsApp: 081299961712',
          left,
          footerY,
          { width: pageWidth - 90, align: 'left' }
        );
      doc
        .fillColor(MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text(
          `Halaman ${i + 1} dari ${range.count}`,
          left + pageWidth - 90,
          footerY,
          { width: 90, align: 'right' }
        );
    }

    doc.end();
  });

  const fileName = safePdfFileName(order.orderId);
  const fileHash = sha256Hex(buffer);
  return { buffer, fileName, fileHash };
}
