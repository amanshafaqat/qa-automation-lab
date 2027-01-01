import { describe, expect, it } from "vitest";
import { buildQaReportCsv, escapeCsvCell } from "../../src/report";

describe("escapeCsvCell", () => {
  it("leaves plain text unchanged", () => {
    expect(escapeCsvCell("Login works")).toBe("Login works");
  });

  it("quotes commas, quotes and newlines", () => {
    expect(escapeCsvCell("a, b")).toBe('"a, b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell("line1\nline2")).toBe('"line1\nline2"');
  });

  it("neutralises spreadsheet formula starts", () => {
    expect(escapeCsvCell("=2+2")).toBe("'=2+2");
    expect(escapeCsvCell("+cmd")).toBe("'+cmd");
    expect(escapeCsvCell("-cmd")).toBe("'-cmd");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(escapeCsvCell("  =2+2")).toBe("'  =2+2");
  });
});

describe("buildQaReportCsv", () => {
  it("exports header, test cases then bugs", () => {
    const csv = buildQaReportCsv(
      [{ title: "Admin can log in", area: "Login", status: "pass" }],
      [{ title: "Error unclear", severity: "High", details: "Steps, then result", status: "Open" }],
    );
    expect(csv).toBe(
      "section,title,area_or_severity,status,details\n" +
        "test_case,Admin can log in,Login,pass,\n" +
        'bug,Error unclear,High,Open,"Steps, then result"\n',
    );
  });

  it("exports only the header when there is no data", () => {
    expect(buildQaReportCsv([], [])).toBe("section,title,area_or_severity,status,details\n");
  });

  it("keeps a formula bug title as text in the report", () => {
    const csv = buildQaReportCsv([], [
      { title: "=HYPERLINK(\"http://evil.example\")", severity: "Low", details: "", status: "Open" },
    ]);
    expect(csv).toContain("\"'=HYPERLINK(\"\"http://evil.example\"\")\"");
    expect(csv).not.toContain(",=HYPERLINK");
  });
});
