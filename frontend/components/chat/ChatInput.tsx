"use client";

import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
} from "@/components/ai-elements/prompt-input";
import { FileTextIcon, ImageIcon, PlusIcon, XIcon } from "lucide-react";

function ChatInputAttachments() {
  const attachments = usePromptInputAttachments();

  if (attachments.files.length === 0) {
    return null;
  }

  return (
    <PromptInputHeader className="gap-2 border-b px-3 py-2">
      {attachments.files.map((file) => {
        const isImage = file.mediaType?.startsWith("image/");
        const name =
          typeof file.filename === "string" && file.filename.trim()
            ? file.filename
            : "Attachment";

        return (
          <div
            className="flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs text-foreground"
            key={file.id}
          >
            {isImage ? (
              <ImageIcon className="size-3.5" />
            ) : (
              <FileTextIcon className="size-3.5" />
            )}
            <span className="max-w-40 truncate">{name}</span>
            <button
              aria-label={`Remove ${name}`}
              className="rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => attachments.remove(file.id)}
              type="button"
            >
              <XIcon className="size-3.5" />
            </button>
          </div>
        );
      })}
    </PromptInputHeader>
  );
}

type ChatInputProps = {
  disabled?: boolean;
  isSubmitting?: boolean;
  onSend: (message: PromptInputMessage) => void;
  onStop?: () => void;
  placeholder?: string;
};

export function ChatInput({
  disabled = false,
  isSubmitting = false,
  onSend,
  onStop,
  placeholder = "Ask about the X-ray, triage or next steps",
}: ChatInputProps) {
  const handleSubmit = (message: PromptInputMessage) => {
    const trimmed = message.text.trim();
    const hasFiles = message.files.length > 0;

    if (!trimmed && !hasFiles) {
      return;
    }

    onSend({
      ...message,
      text: trimmed,
    });
  };

  return (
    <PromptInput
      accept="image/png,image/jpeg"
      className="shrink-0 rounded-xl bg-card [&_[data-slot=input-group]]:rounded-xl"
      maxFileSize={20 * 1024 * 1024}
      maxFiles={1}
      onSubmit={handleSubmit}
      syncHiddenInput={false}
    >
      <ChatInputAttachments />
      <PromptInputTextarea
        className="min-h-[44px] max-h-[120px] text-base leading-relaxed placeholder:text-muted-foreground"
        disabled={disabled}
        placeholder={placeholder}
      />
      <PromptInputFooter>
        <PromptInputTools>
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger
              disabled={disabled}
              tooltip="Add attachment"
            >
              <PlusIcon className="size-4" />
            </PromptInputActionMenuTrigger>
            <PromptInputActionMenuContent>
              <PromptInputActionAddAttachments />
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
        </PromptInputTools>
        <PromptInputSubmit
          disabled={disabled && !isSubmitting}
          onStop={onStop}
          status={isSubmitting ? "submitted" : "ready"}
        />
      </PromptInputFooter>
    </PromptInput>
  );
}
