import { Page } from "@/components/layout/Page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ReportStatus, Triage } from "@/components/ui/triage";
import { getPatientReports } from "@/lib/data/loaders";
import { DATA_MODE_QUERY_PARAM, resolveDataSourceMode } from "@/lib/data/mode";
import { auth } from "@clerk/nextjs/server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PatientReportsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = searchParams ? await searchParams : {};
  const mode = resolveDataSourceMode(params[DATA_MODE_QUERY_PARAM]);
  const { userId } = await auth();
  const reports = await getPatientReports(userId ?? undefined, { mode });

  return (
    <Page description="Every report made for you" title="Reports">
      {reports.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <Card className="flex flex-col" key={report.id}>
              <h2 className="text-xl tracking-[-0.01em]">{report.title}</h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{report.id}</p>
              <dl className="mt-6 divide-y border-t [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-3 [&_dt]:text-muted-foreground">
                <div>
                  <dt>Status</dt>
                  <dd>
                    <ReportStatus status={report.status} />
                  </dd>
                </div>
                <div>
                  <dt>Severity</dt>
                  <dd>
                    <Triage level={report.severity} />
                  </dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd className="tabular-nums">{new Date(report.createdAt).toLocaleString()}</dd>
                </div>
              </dl>
              {report.pdfUrl && (
                <Button asChild className="mt-4 self-start">
                  <a
                    download
                    href={`${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8000"}${report.pdfUrl}`}
                  >
                    Download PDF
                  </a>
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-muted-foreground">No reports yet. Upload an X-ray in chat to get your first one.</Card>
      )}
    </Page>
  );
}
