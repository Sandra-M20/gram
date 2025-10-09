import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate building permit certificate PDF
 */
export const generatePermitCertificate = async (permit) => {
  return new Promise((resolve, reject) => {
    try {
      const filename = `permit-certificate-${permit.referenceNumber}.pdf`;
      const filepath = path.join(__dirname, '../../uploads/certificates', filename);

      // Ensure directory exists
      const dir = path.dirname(filepath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const stream = fs.createWriteStream(filepath);

      doc.pipe(stream);

      // Header
      doc
        .fontSize(24)
        .fillColor('#667eea')
        .text('BUILDING PERMIT CERTIFICATE', { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(14)
        .fillColor('#333')
        .text('GramConnect - Kerala Panchayat Portal', { align: 'center' })
        .moveDown(2);

      // Certificate border
      doc
        .rect(40, 120, doc.page.width - 80, doc.page.height - 240)
        .stroke('#667eea');

      // Certificate content
      doc
        .fontSize(12)
        .fillColor('#333')
        .text(`Reference Number: ${permit.referenceNumber}`, 60, 150)
        .moveDown(1);

      doc
        .text(`This is to certify that the building permit application submitted by:`)
        .moveDown(0.5);

      doc
        .fontSize(14)
        .fillColor('#667eea')
        .text(permit.applicantName, { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(12)
        .fillColor('#333')
        .text(`has been APPROVED for the following construction:`)
        .moveDown(1);

      // Details box
      const detailsY = doc.y;
      doc
        .rect(80, detailsY, doc.page.width - 160, 180)
        .fillAndStroke('#f3f4f6', '#667eea');

      doc
        .fillColor('#333')
        .text(`Building Type: ${permit.buildingType}`, 100, detailsY + 20)
        .text(`Area: ${permit.area}`, 100, detailsY + 45)
        .text(`Purpose: ${permit.purpose}`, 100, detailsY + 70)
        .text(`Ward: ${permit.ward}`, 100, detailsY + 95)
        .text(`Address: ${permit.address}`, 100, detailsY + 120)
        .text(`Approval Date: ${new Date(permit.approvalDate || permit.createdAt).toLocaleDateString('en-IN')}`, 100, detailsY + 145);

      doc.moveDown(12);

      // Footer
      doc
        .fontSize(10)
        .fillColor('#666')
        .text(`Transaction ID: ${permit.payment.transactionId || 'N/A'}`, { align: 'center' })
        .moveDown(0.5)
        .text(`Amount Paid: ₹${permit.payment.amount}`, { align: 'center' })
        .moveDown(2);

      doc
        .fontSize(12)
        .fillColor('#333')
        .text('Authorized Officer', 100, doc.page.height - 150)
        .text('_____________________', 100, doc.page.height - 130);

      if (permit.assignedOfficer && permit.assignedOfficer.name) {
        doc
          .fontSize(10)
          .text(permit.assignedOfficer.name, 100, doc.page.height - 110);
      }

      doc
        .fontSize(12)
        .text('Panchayat Seal', doc.page.width - 200, doc.page.height - 150)
        .text('_____________________', doc.page.width - 200, doc.page.height - 130);

      // QR Code placeholder
      doc
        .fontSize(8)
        .fillColor('#999')
        .text(`Certificate ID: ${permit._id}`, { align: 'center' }, doc.page.height - 80)
        .text(`Generated: ${new Date().toLocaleString('en-IN')}`, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve(`/uploads/certificates/${filename}`);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate simple text-based certificate (fallback if PDFKit fails)
 */
export const generateSimpleCertificate = (permit) => {
  const certificateText = `
========================================
    BUILDING PERMIT CERTIFICATE
    GramConnect - Kerala Panchayat
========================================

Reference Number: ${permit.referenceNumber}

This is to certify that the building permit
application submitted by:

    ${permit.applicantName}

has been APPROVED for the following construction:

Building Type: ${permit.buildingType}
Area: ${permit.area}
Purpose: ${permit.purpose}
Ward: ${permit.ward}
Address: ${permit.address}
Approval Date: ${new Date(permit.approvalDate || permit.createdAt).toLocaleDateString('en-IN')}

Transaction ID: ${permit.payment.transactionId || 'N/A'}
Amount Paid: ₹${permit.payment.amount}

Authorized Officer: ${permit.assignedOfficer?.name || 'Officer'}

Certificate ID: ${permit._id}
Generated: ${new Date().toLocaleString('en-IN')}

========================================
`;

  return certificateText;
};
