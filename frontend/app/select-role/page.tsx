import { auth } from "@clerk/nextjs/server";

export default async function SelectRolePage() {
  const { userId, redirectToSignIn } = await auth();

  if (!userId) {
    return redirectToSignIn();
  }

  return (
    <main className="dark flex min-h-dvh items-center bg-background px-5 py-12 text-foreground">
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-muted-foreground">Pilot access</p>
        <h1 className="mt-3 text-[40px] leading-[1.05] tracking-[-0.03em] sm:text-[56px]">
          Clinician access has not been provisioned
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-muted-foreground">
          OrthoAssist pilot accounts are assigned by the clinic administrator. Contact the pilot coordinator to enable
          the doctor workspace.
        </p>
      </div>
    </main>
  );
}

