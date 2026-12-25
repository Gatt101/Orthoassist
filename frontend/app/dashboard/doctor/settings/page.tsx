import { Page } from "@/components/layout/Page";
import { Card } from "@/components/ui/card";
import { DATA_SOURCE_MODE } from "@/lib/data/mode";

export default function DoctorSettingsPage() {
  return (
    <Page description="How this preview is configured" title="Settings">
      <Card>
        <dl className="grid gap-x-8 gap-y-2 md:grid-cols-[200px_1fr]">
          <dt className="text-muted-foreground">Default data source</dt>
          <dd>{DATA_SOURCE_MODE === "api" ? "Live" : "Mock"}</dd>
          <dt className="mt-4 text-muted-foreground md:mt-0">To change it</dt>
          <dd className="max-w-[60ch]">
            Set <code className="font-mono text-sm">NEXT_PUBLIC_DATA_SOURCE</code> to{" "}
            <code className="font-mono text-sm">api</code> or <code className="font-mono text-sm">mock</code> in your env,
            then restart the frontend server.
          </dd>
        </dl>
      </Card>
    </Page>
  );
}
