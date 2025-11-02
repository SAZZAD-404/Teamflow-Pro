import { Parser } from 'json2csv';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { Readable } from 'stream';
import reportingService, { ReportFilters } from './reporting.service';

export type ExportFormat = 'csv' | 'excel' | 'pdf';
export type ReportType = 'clicks' | 'conversions' | 'offers' | 'subids' | 'countries';

export interface ExportOptions {
  format: ExportFormat;
  reportType: ReportType;
  publisherId: string;
  filters: ReportFilters;
}

export interface ExportResult {
  buffer: Buffer;
  filename: string;
  mimeType: string;
}

class ReportExportService {
  /**
   * Export report in the specified format
   */
  async exportReport(options: ExportOptions): Promise<ExportResult> {
    const { format, reportType, publisherId, filters } = options;

    // Fetch all data (no pagination for export)
    const exportFilters = { ...filters, page: 1, limit: 100000 };
    let data: any[];
    let reportName: string;

    switch (reportType) {
      case 'clicks':
        const clickReport = await reportingService.getClickReport(publisherId, exportFilters);
        data = clickReport.data;
        reportName = 'Click Report';
        break;
      case 'conversions':
        const conversionReport = await reportingService.getConversionReport(publisherId, exportFilters);
        data = conversionReport.data;
        reportName = 'Conversion Report';
        break;
      case 'offers':
        const offerReport = await reportingService.getOfferReport(publisherId, exportFilters);
        data = offerReport.data;
        reportName = 'Offer Performance Report';
        break;
      case 'subids':
        const subIdReport = await reportingService.getSubIdReport(publisherId, exportFilters);
        data = subIdReport.data;
        reportName = 'Sub ID Performance Report';
        break;
      case 'countries':
        const countryReport = await reportingService.getCountryReport(publisherId, exportFilters);
        data = countryReport.data;
        reportName = 'Country Performance Report';
        break;
      default:
        throw new Error(`Invalid report type: ${reportType}`);
    }

    // Generate export based on format
    switch (format) {
      case 'csv':
        return await this.exportToCSV(data, reportName, reportType);
      case 'excel':
        return await this.exportToExcel(data, reportName, reportType);
      case 'pdf':
        return await this.exportToPDF(data, reportName, reportType);
      default:
        throw new Error(`Invalid export format: ${format}`);
    }
  }

  /**
   * Export data to CSV format
   */
  private async exportToCSV(data: any[], reportName: string, reportType: ReportType): Promise<ExportResult> {
    const fields = this.getFieldsForReportType(reportType);
    
    const parser = new Parser({ fields });
    const csv = parser.parse(data);

    const buffer = Buffer.from(csv, 'utf-8');
    const filename = `${this.sanitizeFilename(reportName)}_${Date.now()}.csv`;

    return {
      buffer,
      filename,
      mimeType: 'text/csv'
    };
  }

  /**
   * Export data to Excel format
   */
  private async exportToExcel(data: any[], reportName: string, reportType: ReportType): Promise<ExportResult> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(reportName);

    // Get columns based on report type
    const columns = this.getColumnsForReportType(reportType);
    worksheet.columns = columns;

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Add data rows
    data.forEach(row => {
      worksheet.addRow(row);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      if (column.header) {
        let maxLength = column.header.length;
        column.eachCell?.({ includeEmpty: false }, cell => {
          const cellLength = cell.value ? cell.value.toString().length : 0;
          if (cellLength > maxLength) {
            maxLength = cellLength;
          }
        });
        column.width = Math.min(maxLength + 2, 50);
      }
    });

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `${this.sanitizeFilename(reportName)}_${Date.now()}.xlsx`;

    return {
      buffer: Buffer.from(buffer),
      filename,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };
  }

  /**
   * Export data to PDF format
   */
  private async exportToPDF(data: any[], reportName: string, reportType: ReportType): Promise<ExportResult> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: 'A4', layout: 'landscape' });
        const chunks: Buffer[] = [];

        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const filename = `${this.sanitizeFilename(reportName)}_${Date.now()}.pdf`;
          resolve({
            buffer,
            filename,
            mimeType: 'application/pdf'
          });
        });

        // Add title
        doc.fontSize(18).text(reportName, { align: 'center' });
        doc.moveDown();

        // Add date range
        doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
        doc.moveDown();

        // Add table
        this.addTableToPDF(doc, data, reportType);

        // Add footer with page numbers
        const pages = doc.bufferedPageRange();
        for (let i = 0; i < pages.count; i++) {
          doc.switchToPage(i);
          doc.fontSize(8).text(
            `Page ${i + 1} of ${pages.count}`,
            50,
            doc.page.height - 50,
            { align: 'center' }
          );
        }

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add table to PDF document
   */
  private addTableToPDF(doc: typeof PDFDocument.prototype, data: any[], reportType: ReportType): void {
    const columns = this.getColumnsForReportType(reportType);
    const tableTop = doc.y;
    const columnWidth = (doc.page.width - 100) / columns.length;
    
    // Draw header
    doc.fontSize(9).font('Helvetica-Bold');
    columns.forEach((col, i) => {
      doc.text(
        col.header || '',
        50 + i * columnWidth,
        tableTop,
        { width: columnWidth, align: 'left' }
      );
    });

    doc.moveDown();
    const headerBottom = doc.y;
    doc.moveTo(50, headerBottom).lineTo(doc.page.width - 50, headerBottom).stroke();
    doc.moveDown(0.5);

    // Draw rows (limit to prevent overflow)
    doc.font('Helvetica').fontSize(8);
    const maxRows = Math.min(data.length, 50); // Limit rows per page
    
    for (let rowIndex = 0; rowIndex < maxRows; rowIndex++) {
      const row = data[rowIndex];
      const rowTop = doc.y;

      // Check if we need a new page
      if (rowTop > doc.page.height - 100) {
        doc.addPage();
        doc.fontSize(8);
      }

      columns.forEach((col, colIndex) => {
        const value = row[col.key] !== undefined && row[col.key] !== null ? row[col.key].toString() : '';
        doc.text(
          value,
          50 + colIndex * columnWidth,
          doc.y,
          { width: columnWidth, align: 'left', continued: colIndex < columns.length - 1 }
        );
      });

      doc.moveDown(0.5);
    }

    if (data.length > maxRows) {
      doc.moveDown();
      doc.fontSize(8).text(`Note: Showing first ${maxRows} of ${data.length} rows. Export to CSV or Excel for complete data.`, {
        align: 'center',
        color: 'gray'
      });
    }
  }

  /**
   * Get fields for CSV export based on report type
   */
  private getFieldsForReportType(reportType: ReportType): string[] {
    switch (reportType) {
      case 'clicks':
        return ['id', 'offer_name', 'sub_id_1', 'sub_id_2', 'sub_id_3', 'sub_id_4', 'sub_id_5', 
                'created_at', 'device_type', 'country', 'state', 'referrer', 'ip_address'];
      case 'conversions':
        return ['id', 'offer_name', 'transaction_id', 'sub_id_1', 'sub_id_2', 'sub_id_3', 'sub_id_4', 'sub_id_5',
                'created_at', 'device_type', 'country', 'state', 'status', 'payout_amount', 'ip_address'];
      case 'offers':
        return ['offer_id', 'offer_name', 'clicks', 'conversions', 'conversion_rate', 
                'total_payout', 'pending_payout', 'approved_payout'];
      case 'subids':
        return ['sub_id_1', 'sub_id_2', 'sub_id_3', 'sub_id_4', 'sub_id_5', 
                'clicks', 'conversions', 'conversion_rate', 'total_payout'];
      case 'countries':
        return ['country', 'clicks', 'conversions', 'conversion_rate', 'total_payout'];
      default:
        return [];
    }
  }

  /**
   * Get columns for Excel/PDF export based on report type
   */
  private getColumnsForReportType(reportType: ReportType): Array<{ header: string; key: string; width?: number }> {
    switch (reportType) {
      case 'clicks':
        return [
          { header: 'ID', key: 'id', width: 36 },
          { header: 'Offer', key: 'offer_name', width: 25 },
          { header: 'Sub ID 1', key: 'sub_id_1', width: 15 },
          { header: 'Sub ID 2', key: 'sub_id_2', width: 15 },
          { header: 'Sub ID 3', key: 'sub_id_3', width: 15 },
          { header: 'Sub ID 4', key: 'sub_id_4', width: 15 },
          { header: 'Sub ID 5', key: 'sub_id_5', width: 15 },
          { header: 'Time', key: 'created_at', width: 20 },
          { header: 'Device', key: 'device_type', width: 12 },
          { header: 'Country', key: 'country', width: 10 },
          { header: 'State', key: 'state', width: 15 },
          { header: 'Referrer', key: 'referrer', width: 30 },
          { header: 'IP Address', key: 'ip_address', width: 15 }
        ];
      case 'conversions':
        return [
          { header: 'ID', key: 'id', width: 36 },
          { header: 'Offer', key: 'offer_name', width: 25 },
          { header: 'Transaction ID', key: 'transaction_id', width: 25 },
          { header: 'Sub ID 1', key: 'sub_id_1', width: 15 },
          { header: 'Sub ID 2', key: 'sub_id_2', width: 15 },
          { header: 'Sub ID 3', key: 'sub_id_3', width: 15 },
          { header: 'Sub ID 4', key: 'sub_id_4', width: 15 },
          { header: 'Sub ID 5', key: 'sub_id_5', width: 15 },
          { header: 'Time', key: 'created_at', width: 20 },
          { header: 'Device', key: 'device_type', width: 12 },
          { header: 'Country', key: 'country', width: 10 },
          { header: 'State', key: 'state', width: 15 },
          { header: 'Status', key: 'status', width: 12 },
          { header: 'Payout', key: 'payout_amount', width: 12 },
          { header: 'IP Address', key: 'ip_address', width: 15 }
        ];
      case 'offers':
        return [
          { header: 'Offer ID', key: 'offer_id', width: 36 },
          { header: 'Offer Name', key: 'offer_name', width: 30 },
          { header: 'Clicks', key: 'clicks', width: 12 },
          { header: 'Conversions', key: 'conversions', width: 15 },
          { header: 'Conv. Rate %', key: 'conversion_rate', width: 15 },
          { header: 'Total Payout', key: 'total_payout', width: 15 },
          { header: 'Pending', key: 'pending_payout', width: 15 },
          { header: 'Approved', key: 'approved_payout', width: 15 }
        ];
      case 'subids':
        return [
          { header: 'Sub ID 1', key: 'sub_id_1', width: 15 },
          { header: 'Sub ID 2', key: 'sub_id_2', width: 15 },
          { header: 'Sub ID 3', key: 'sub_id_3', width: 15 },
          { header: 'Sub ID 4', key: 'sub_id_4', width: 15 },
          { header: 'Sub ID 5', key: 'sub_id_5', width: 15 },
          { header: 'Clicks', key: 'clicks', width: 12 },
          { header: 'Conversions', key: 'conversions', width: 15 },
          { header: 'Conv. Rate %', key: 'conversion_rate', width: 15 },
          { header: 'Total Payout', key: 'total_payout', width: 15 }
        ];
      case 'countries':
        return [
          { header: 'Country', key: 'country', width: 15 },
          { header: 'Clicks', key: 'clicks', width: 12 },
          { header: 'Conversions', key: 'conversions', width: 15 },
          { header: 'Conv. Rate %', key: 'conversion_rate', width: 15 },
          { header: 'Total Payout', key: 'total_payout', width: 15 }
        ];
      default:
        return [];
    }
  }

  /**
   * Sanitize filename for safe file system usage
   */
  private sanitizeFilename(filename: string): string {
    return filename
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  }
}

export default new ReportExportService();
