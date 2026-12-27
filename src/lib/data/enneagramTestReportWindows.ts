// src/lib/data/enneagramTestReportWindows.ts
// Time periods offered on /admin/enneagram-test. Shared by the page and its loader.
export const REPORT_WINDOWS = [7, 30, 90] as const;
export type ReportWindow = (typeof REPORT_WINDOWS)[number];
