"use client";

import {
    Message,
    MessageContent,
    MessageResponse,
} from "@/components/ai-elements/message";
import { SecureReportDownload } from "@/components/reports/SecureReportDownload";
import { buttonVariants } from "@/components/ui/button";
import type { AgentTraceStep, ChatAttachment } from "@/hooks/useChat";
import { cn } from "@/lib/utils";

import { AttachmentPreview } from "./AttachmentPreview";

export type ChatRole = "assistant" | "user";

type MessageBubbleProps = {
  attachment?: ChatAttachment;
  content: string;
  role: ChatRole;
  trace?: AgentTraceStep[];
};

/** Strip trailing `\n\nReport: <url>` lines injected by the backend and return them separately.
 * Handles both absolute (https://...) and relative (/storage/...) URLs. */
function extractReportUrl(text: string): { body: string; reportUrl: string | null } {
  // Match both absolute URLs (https://...) and relative paths (/storage/...)
  const match = text.match(/\n\n(?:Draft report|Report):\s*((?:https?:\/\/|\/)\S+)\s*$/i);
  if (!match) return { body: text, reportUrl: null };
  const url = match[1];
  return { body: text.slice(0, match.index), reportUrl: url };
}

function formatTraceStep(step: AgentTraceStep): string {
  if (step.type === "supervisor_decision") {
    const iteration = typeof step.iteration === "number" ? `iter ${step.iteration}` : "iter ?";
    const agent = step.active_agent || "unknown_agent";
    const calls = Array.isArray(step.tool_calls) && step.tool_calls.length > 0 ? step.tool_calls.join(", ") : "none";
    return `${iteration} | ${agent} | planned: ${calls}`;
  }
  if (step.type === "tool_execution") {
    return `executed: ${step.tool_name || "unknown_tool"}`;
  }
  return JSON.stringify(step);
}

export function MessageBubble({ attachment, content, role, trace }: MessageBubbleProps) {
  const isUser = role === "user";
  const { body, reportUrl } = !isUser ? extractReportUrl(content) : { body: content, reportUrl: null };

  return (
    <Message from={role}>
      <MessageContent className="group-[.is-user]:rounded-none group-[.is-user]:bg-transparent group-[.is-user]:px-0 group-[.is-user]:py-0">
        <div
          className={cn(
            "max-w-[72ch] rounded-2xl px-5 py-4",
            isUser
              ? "ml-auto rounded-br bg-primary text-primary-foreground"
              : "rounded-bl border bg-card text-card-foreground"
          )}
        >
          {body ? (
            isUser ? (
              <p className="m-0 whitespace-pre-wrap text-base leading-relaxed">{body}</p>
            ) : (
              <MessageResponse className="text-base leading-relaxed">{body}</MessageResponse>
            )
          ) : null}
          {reportUrl ? (
            <SecureReportDownload className={buttonVariants({ className: "mt-4" })} reportUrl={reportUrl} />
          ) : null}
          {attachment ? <AttachmentPreview attachment={attachment} /> : null}
          {role === "assistant" && Array.isArray(trace) && trace.length > 0 ? (
            <details className="mt-4 border-t pt-3 text-sm text-muted-foreground">
              <summary className="w-fit cursor-pointer hover:text-foreground">Agent trace</summary>
              <div className="mt-2 space-y-1 font-mono text-xs">
                {trace.map((step, index) => (
                  <p className="m-0" key={`trace-${index.toString(36)}`}>
                    {index + 1}. {formatTraceStep(step)}
                  </p>
                ))}
              </div>
            </details>
          ) : null}
        </div>
      </MessageContent>
    </Message>
  );
}
