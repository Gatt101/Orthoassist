import { Page } from "@/components/layout/Page";
import { auth } from "@clerk/nextjs/server";
import { ChatWindow } from "@/components/chat/ChatWindow";

export default async function DoctorChatPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) {
    return redirectToSignIn();
  }

  return (
    <Page className="flex h-full flex-col" description="Findings, triage and report-ready answers" title="Assistant">
      <ChatWindow actorId={userId} mode="doctor" />
    </Page>
  );
}
