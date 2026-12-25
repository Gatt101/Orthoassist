import { Page } from "@/components/layout/Page";
import { DoctorPatientsPanel } from "@/components/patients/DoctorPatientsPanel";
import { getDoctorPatients } from "@/lib/data/loaders";
import { DATA_MODE_QUERY_PARAM, resolveDataSourceMode } from "@/lib/data/mode";
import { auth } from "@clerk/nextjs/server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function DoctorPatientsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = searchParams ? await searchParams : {};
  const mode = resolveDataSourceMode(params[DATA_MODE_QUERY_PARAM]);
  const { getToken, userId } = await auth();
  const token = await getToken();
  const patients = await getDoctorPatients(userId ?? undefined, { mode, token });

  return (
    <Page description="Deidentified cases, with the urgent ones marked" title="Patients">
      <DoctorPatientsPanel initialPatients={patients} />
    </Page>
  );
}
