import { DEMO_GOOGLE_SPREADSHEETS } from '../../data/demoData.ts';
import type { SheetExportMode } from '../../types/marketing.ts';

export interface SimulatedExportReceipt {
  isSimulated: true;
  completedAtLabel: string;
  spreadsheetName: string;
  worksheetName: string;
  exportMode: SheetExportMode;
  rowCount: number;
}

export const demoGoogleSheetsAdapter = {
  mode: 'demo' as const,
  listSampleSpreadsheets() {
    return DEMO_GOOGLE_SPREADSHEETS;
  },
  async simulateExport(params: {
    spreadsheetName: string;
    worksheetName: string;
    exportMode: SheetExportMode;
    rowCount: number;
  }): Promise<SimulatedExportReceipt> {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return {
      isSimulated: true,
      completedAtLabel: `${hh}:${mm}`,
      spreadsheetName: params.spreadsheetName,
      worksheetName: params.worksheetName,
      exportMode: params.exportMode,
      rowCount: params.rowCount,
    };
  },
};
