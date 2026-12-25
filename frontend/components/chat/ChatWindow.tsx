"use client";

import {
    Conversation,
    ConversationContent,
    ConversationDownload,
    ConversationEmptyState,
    ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";
import { type ChatAttachment, useChat } from "@/hooks/useChat";
import { useUser } from "@clerk/nextjs";
import { MessageCircleIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
    Reasoning,
    ReasoningContent,
    ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import type { AgentTraceStep } from "@/hooks/useChat";

import { ChatInput } from "./ChatInput";
import { MessageBubble } from "./MessageBubble";

type ChatWindowMode = "doctor" | "patient";

type ChatWindowProps = {
  actorId: string;
  mode: ChatWindowMode;
  patientId?: string;
};

function buildOpeningMessage(mode: ChatWindowMode, name?: string | null): string {
  const salutation =
    name
      ? mode === "doctor"
        ? `Hello, Dr. ${name}.`
        : `Hello, ${name}.`
      : mode === "doctor"
        ? "Hello, Doctor."
        : "Hello.";

  if (mode === "doctor") {
    return (
      `${salutation} This workspace accepts one **deidentified PNG or JPEG X-ray** per case.\n\n` +
      `Upload a hand/wrist or leg/ankle image and add the clinical context. ` +
      `Model observations are research-grade assistance and require clinician review. ` +
      `Do not include names, dates of birth, phone numbers, or email addresses.`
    );
  }

  return (
    `${salutation} I'm **OrthoAssist**, your orthopedic assistant.\n\n` +
    `Before we start, please share a few details so I can personalise your analysis and any reports generated for you:\n\n` +
    `- **Your full name**\n` +
    `- **Age**\n` +
    `- **Gender** (Male / Female / Other)\n\n` +
    `You can type them in one go, e.g.:\n` +
    `> *Name: Sarah Jones, Age: 34, Gender: Female*\n\n` +
    `After that, upload your X-ray image and I'll analyse it for you.`
  );
}

function isSupportedDocType(mediaType: string | undefined): boolean {
  if (!mediaType) {
    return false;
  }
  return (
    mediaType === "application/pdf" ||
    mediaType === "application/msword" ||
    mediaType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

function isDicomLikeFile(file: PromptInputMessage["files"][number]): boolean {
  const mediaType = typeof file.mediaType === "string" ? file.mediaType.toLowerCase() : "";
  const filename = typeof file.filename === "string" ? file.filename.toLowerCase() : "";
  return mediaType.includes("dicom") || filename.endsWith(".dcm") || filename.endsWith(".dicom");
}

function isDicomArchiveFile(file: PromptInputMessage["files"][number]): boolean {
  const mediaType = typeof file.mediaType === "string" ? file.mediaType.toLowerCase() : "";
  const filename = typeof file.filename === "string" ? file.filename.toLowerCase() : "";
  return mediaType.includes("zip") || filename.endsWith(".zip");
}

function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      resolve(typeof reader.result === "string" ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

async function blobUrlToDataUrl(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const blob = await response.blob();
    return await blobToDataUrl(blob);
  } catch {
    return null;
  }
}

async function pickAttachmentPayload(
  files: PromptInputMessage["files"]
): Promise<{ payload: string | null; payloads: string[]; preview: ChatAttachment | null; isVolumetric: boolean }> {
  if (files.length === 0) {
    return {
      payload: null,
      payloads: [],
      preview: null,
      isVolumetric: false,
    };
  }

  const preferredFile =
    files.find(
      (file) =>
        typeof file.mediaType === "string" &&
        (file.mediaType.startsWith("image/") || isSupportedDocType(file.mediaType))
    ) ?? files[0];

  const name =
    typeof preferredFile.filename === "string" && preferredFile.filename.trim()
      ? preferredFile.filename
      : "Attachment";

  if (typeof preferredFile.url !== "string") {
    return {
      payload: null,
      payloads: [],
      preview: {
        mediaType: preferredFile.mediaType,
        name,
      },
      isVolumetric: false,
    };
  }

  const toPayload = async (file: PromptInputMessage["files"][number]) => {
    if (typeof file.url !== "string") {
      return null;
    }
    if (file.url.startsWith("data:")) {
      return file.url;
    }
    if (file.url.startsWith("blob:")) {
      return await blobUrlToDataUrl(file.url);
    }
    return null;
  };

  const payloads = (await Promise.all(files.map((file) => toPayload(file)))).filter(
    (value): value is string => typeof value === "string" && value.length > 0
  );
  const isVolumetric =
    (files.length > 1 && files.every((file) => isDicomLikeFile(file))) ||
    (files.length === 1 && isDicomArchiveFile(files[0]));

  if (preferredFile.url.startsWith("data:")) {
    return {
      payload: payloads[0] ?? preferredFile.url,
      payloads,
      preview: {
        dataUrl: preferredFile.url,
        mediaType: preferredFile.mediaType,
        name,
      },
      isVolumetric,
    };
  }

  if (preferredFile.url.startsWith("blob:")) {
    const dataUrl = await blobUrlToDataUrl(preferredFile.url);
    return {
      payload: payloads[0] ?? dataUrl,
      payloads,
      preview: {
        dataUrl: dataUrl ?? undefined,
        mediaType: preferredFile.mediaType,
        name,
      },
      isVolumetric,
    };
  }

  return {
    payload: payloads[0] ?? null,
    payloads,
    preview: {
      mediaType: preferredFile.mediaType,
      name,
    },
    isVolumetric,
  };
}

function formatTraceForReasoning(step: AgentTraceStep): string {
  if (step.type === "session_started") {
    return step.tool_name ? `Session accepted for **${step.tool_name}**` : "Session accepted by backend";
  }
  if (step.type === "tool_execution_started") {
    return `Starting **${step.tool_name || "tool"}**`;
  }
  if (step.type === "tool_progress") {
    return step.message || `Still running **${step.tool_name || "tool"}**`;
  }
  if (step.type === "supervisor_decision") {
    const agent = step.active_agent || "agent";
    const calls =
      Array.isArray(step.tool_calls) && step.tool_calls.length > 0
        ? step.tool_calls.join(", ")
        : "planning";
    return `**${agent}** → ${calls}`;
  }
  if (step.type === "tool_execution") {
    return `Running **${step.tool_name || "tool"}**`;
  }
  return JSON.stringify(step);
}

export function ChatWindow({ mode, patientId }: ChatWindowProps) {
  const [deidentifiedConfirmed, setDeidentifiedConfirmed] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentChatId = searchParams.get("chat_id");
  const { user } = useUser();
  const actorName = user?.fullName ?? user?.firstName ?? undefined;
  const patientIdFromQuery = searchParams.get("patient_id") || undefined;

  const { chatId, messages, isLoading, liveTrace, error, sendMessage, stop } = useChat({
    initialChatId: currentChatId,
    openingMessage: buildOpeningMessage(mode, actorName),
    patientId: patientId ?? patientIdFromQuery,
  });

  useEffect(() => {
    if (!chatId || chatId === currentChatId) {
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("chat_id", chatId);
    router.replace(`?${params.toString()}`);
  }, [chatId, currentChatId, router, searchParams]);

  const handleSend = async (message: PromptInputMessage) => {
    if (message.files.length > 0 && !deidentifiedConfirmed) {
      setUploadError("Confirm that the image is deidentified before uploading.");
      return;
    }
    setUploadError(null);
    const attachmentSelection = await pickAttachmentPayload(message.files);
    void sendMessage({
      attachment: attachmentSelection.payload,
      attachments: attachmentSelection.payloads,
      attachmentMeta: attachmentSelection.preview,
      deidentifiedConfirmed,
      isVolumetric: attachmentSelection.isVolumetric,
      text: message.text,
    });
  };

  const exportableMessages = useMemo(
    () => messages.map(({ content, role }) => ({ content, role })),
    [messages]
  );

  return (
    <section className="flex min-h-[420px] flex-1 flex-col gap-3">
      <div className="relative flex min-h-0 flex-1 overflow-hidden rounded-xl border bg-muted/40">
        <Conversation className="w-full">
          <ConversationContent className="mx-auto w-full max-w-[860px] gap-4 px-4 pb-6 pt-16 sm:px-6 lg:pt-6">
            {messages.length === 0 ? (
              <ConversationEmptyState
                description="Ask your first question to start the analysis"
                icon={<MessageCircleIcon className="size-5" />}
                title="No messages yet"
              />
            ) : (
              messages.map((message) => (
                <MessageBubble
                  attachment={message.attachment}
                  content={message.content}
                  key={message.id}
                  role={message.role}
                  trace={message.trace}
                />
              ))
            )}
            {isLoading ? (
              <div className="w-fit max-w-[72ch] rounded-2xl rounded-bl border bg-card px-5 py-4">
                <Reasoning className="mb-0" isStreaming={isLoading}>
                  <ReasoningTrigger />
                  <ReasoningContent>
                    {liveTrace.length > 0
                      ? liveTrace
                          .map((step: AgentTraceStep, i: number) => `${i + 1}. ${formatTraceForReasoning(step)}`)
                          .join("\n")
                      : "Analyzing your request..."}
                  </ReasoningContent>
                </Reasoning>
              </div>
            ) : null}
            {error ? (
              <p className="rounded-lg border border-destructive bg-card px-4 py-3 text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </ConversationContent>
          <ConversationScrollButton className="bg-card" />
          <ConversationDownload className="bg-card" messages={exportableMessages} />
        </Conversation>
      </div>

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input
          checked={deidentifiedConfirmed}
          className="mt-0.5 size-4 shrink-0 accent-[var(--machine)]"
          onChange={(event) => setDeidentifiedConfirmed(event.target.checked)}
          type="checkbox"
        />
        I confirm uploaded X-rays contain no name, date of birth, phone number, email address, or other direct patient
        identifier.
      </label>
      {uploadError ? (
        <p className="text-sm text-destructive" role="alert">
          {uploadError}
        </p>
      ) : null}
      <ChatInput
        disabled={isLoading}
        isSubmitting={isLoading}
        onSend={handleSend}
        onStop={stop}
        placeholder={
          mode === "doctor"
            ? "Ask for a differential, triage or a report-ready summary"
            : "Ask what this means, how serious it is and what to do next"
        }
      />
    </section>
  );
}
