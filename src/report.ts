/**
 * QA report CSV export.
 *
 * Test cases and bug reports are user-typed text, so the export must be
 * safe to open in a spreadsheet:
 * - cells with commas, quotes or newlines are quoted (quotes doubled)
 * - cells starting with =, +, - or @ are prefixed with an apostrophe so
 *   a spreadsheet treats them as text, not a formula (CSV injection)
 */

export interface TestCaseRecord {
  title: string;
  area: string;
  status: string;
}

export interface BugRecord {
  title: string;
  severity: string;
  details: string;
  status: string;
}

const FORMULA_START = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: string): string {
  let cell = value ?? "";
  if (FORMULA_START.test(cell.trimStart())) {
    cell = `'${cell}`;
  }
  if (/[",\n\r]/.test(cell)) {
    cell = `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

function row(cells: string[]): string {
  return cells.map(escapeCsvCell).join(",");
}

/** One CSV with a header, then test-case rows, then bug rows. */
export function buildQaReportCsv(testCases: TestCaseRecord[], bugs: BugRecord[]): string {
  const lines = [row(["section", "title", "area_or_severity", "status", "details"])];
  for (const t of testCases) {
    lines.push(row(["test_case", t.title, t.area, t.status, ""]));
  }
  for (const b of bugs) {
    lines.push(row(["bug", b.title, b.severity, b.status, b.details]));
  }
  return lines.join("\n") + "\n";
}
