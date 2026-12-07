/**
 * Safe CSV builder & downloader with RFC-4180 escaping, UTF-8 BOM for Excel,
 * and spreadsheet formula-injection neutralization.
 */

const FORMULA_PREFIX_CHARS = new Set(['=', '+', '-', '@', '\t', '\r']);

export type CsvCellValue = string | number | boolean | null | undefined;

export function sanitizeCsvCell(value: CsvCellValue): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }

  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }

  let text = String(value);

  // Neutralize spreadsheet formula triggers (=, +, -, @, tab, CR) on string values
  // so untrusted campaign names cannot execute formulas in Excel or Google Sheets.
  if (text.length > 0 && FORMULA_PREFIX_CHARS.has(text[0])) {
    text = `'${text}`;
  }

  if (
    text.includes(',') ||
    text.includes('"') ||
    text.includes('\n') ||
    text.includes('\r')
  ) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export function buildCsvContent(
  headers: readonly string[],
  rows: readonly (readonly CsvCellValue[])[],
): string {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const bodyLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(','));
  return [headerLine, ...bodyLines].join('\r\n');
}

export function downloadCsvFile(
  filename: string,
  headers: readonly string[],
  rows: readonly (readonly CsvCellValue[])[],
): void {
  const csvBody = buildCsvContent(headers, rows);
  // Prepend UTF-8 BOM so Microsoft Excel on Windows opens ₹ and UTF-8 text cleanly
  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
