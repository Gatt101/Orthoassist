"use client";

import { FileTextIcon, ImageIcon, PaperclipIcon } from "lucide-react";

import type { ChatAttachment } from "@/hooks/useChat";

type AttachmentPreviewProps = {
  attachment: ChatAttachment;
};

function isImageAttachment(attachment: ChatAttachment): boolean {
  if (attachment.mediaType?.startsWith("image/")) {
    return true;
  }
  return attachment.dataUrl?.startsWith("data:image/") ?? false;
}

export function AttachmentPreview({ attachment }: AttachmentPreviewProps) {
  const imageAttachment = isImageAttachment(attachment);
  const openableHref = attachment.dataUrl;

  return (
    <div className="mt-2 w-full max-w-sm rounded-lg bg-card p-2 text-card-foreground">
      {imageAttachment && attachment.dataUrl ? (
        <img
          alt={attachment.name}
          className="max-h-[420px] w-full rounded-md bg-black object-contain"
          src={attachment.dataUrl}
        />
      ) : null}
      <div className="mt-2 flex items-center gap-2 text-xs">
        {imageAttachment ? (
          <ImageIcon className="size-4 shrink-0" />
        ) : attachment.mediaType?.includes("pdf") ||
          attachment.mediaType?.includes("word") ? (
          <FileTextIcon className="size-4 shrink-0" />
        ) : (
          <PaperclipIcon className="size-4 shrink-0" />
        )}
        <span className="line-clamp-1">{attachment.name}</span>
      </div>
      {!imageAttachment && openableHref ? (
        <a
          className="mt-1 inline-block text-xs underline underline-offset-2"
          href={openableHref}
          rel="noreferrer"
          target="_blank"
        >
          Open attachment
        </a>
      ) : null}
    </div>
  );
}
