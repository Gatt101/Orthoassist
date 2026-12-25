import { Page } from "@/components/layout/Page";
import { SecureReportDownload } from "@/components/reports/SecureReportDownload";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ReportStatus, Triage } from "@/components/ui/triage";
import { getDoctorReports } from "@/lib/data/loaders";
import { DATA_MODE_QUERY_PARAM, resolveDataSourceMode } from "@/lib/data/mode";
import { auth } from "@clerk/nextjs/server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function DoctorReportsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = searchParams ? await searchParams : {};
  const mode = resolveDataSourceMode(params[DATA_MODE_QUERY_PARAM]);
  const { getToken, userId } = await auth();
  const token = await getToken();
  const reports = await getDoctorReports(userId ?? undefined, { mode, token });

  return (
    <Page description="Check status and severity before you sign" title="Reports">
      <Card className="relative overflow-x-auto p-0">
        {reports.length > 0 ? (
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead className="text-sm text-muted-foreground">
              <tr className="[&>th]:px-6 [&>th]:py-4 [&>th]:font-normal">
                <th>Report</th>
                <th>Patient</th>
                <th>Status</th>
                <th>Severity</th>
                <th>Created</th>
                <th>
                  <span className="sr-only">Download</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr className="border-t transition-colors hover:bg-muted/40 [&>td]:px-6 [&>td]:py-4" key={report.id}>
                  <td>
                    <p>{report.title}</p>
                    <p className="font-mono text-xs text-muted-foreground">{report.id}</p>
                  </td>
                  <td>{report.patientName}</td>
                  <td>
                    <ReportStatus status={report.status} />
                  </td>
                  <td>
                    <Triage level={report.severity} />
                  </td>
                  <td className="whitespace-nowrap tabular-nums text-muted-foreground">
                    {new Date(report.createdAt).toLocaleString()}
                  </td>
                  <td className="text-right">
                    {report.pdfUrl ? (
                      <SecureReportDownload
                        className={buttonVariants({ size: "sm", variant: "outline" })}
                        label="Download draft"
                        reportUrl={report.pdfUrl}
                      />
                    ) : (
                      <span className="text-sm text-muted-foreground">No PDF</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-muted-foreground">No reports yet. They appear here once a study is drafted.</p>
        )}
      </Card>
    </Page>
  );
}
