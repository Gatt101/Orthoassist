import { Page } from "@/components/layout/Page";
import { auth } from "@clerk/nextjs/server";
import { ChatWindow } from "@/components/chat/ChatWindow";

export default async function PatientChatPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) {
    return redirectToSignIn();
  }

  return (
    <Page className="flex h-full flex-col" description="Ask in plain language and get practical next steps" title="Assistant">
      <ChatWindow actorId={userId} mode="patient" patientId={userId} />
    </Page>
  );
}
