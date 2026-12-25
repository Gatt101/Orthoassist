import { Page } from "@/components/layout/Page";
import { Card } from "@/components/ui/card";
import { ReportStatus, Triage } from "@/components/ui/triage";
import { getPatientReports } from "@/lib/data/loaders";
import { DATA_MODE_QUERY_PARAM, resolveDataSourceMode } from "@/lib/data/mode";
import { auth } from "@clerk/nextjs/server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PatientHomePage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = searchParams ? await searchParams : {};
  const mode = resolveDataSourceMode(params[DATA_MODE_QUERY_PARAM]);
  const { userId } = await auth();
  const reports = await getPatientReports(userId ?? undefined, { mode });

  const latestReport = reports[0];

  return (
    <Page description="Your latest report and where it stands" title="Dashboard">
      <Card className="md:p-10">
        {latestReport ? (
          <>
            <p className="text-muted-foreground">Latest report</p>
            <h2 className="mt-2 max-w-[24ch] text-[28px] leading-tight tracking-[-0.02em] md:text-[36px]">
              {latestReport.title}
            </h2>
            <dl className="mt-8 divide-y border-t [&>div]:grid [&>div]:grid-cols-[120px_1fr] [&>div]:py-4 md:[&>div]:grid-cols-[200px_1fr] [&_dt]:text-muted-foreground">
              <div>
                <dt>Status</dt>
                <dd>
                  <ReportStatus status={latestReport.status} />
                </dd>
              </div>
              <div>
                <dt>Severity</dt>
                <dd>
                  <Triage level={latestReport.severity} />
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-muted-foreground">No reports yet. Upload an X-ray in chat to get your first one.</p>
        )}
      </Card>
    </Page>
  );
}
