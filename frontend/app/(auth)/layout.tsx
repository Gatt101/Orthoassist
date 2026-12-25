import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="dark grid min-h-dvh bg-background text-foreground lg:grid-cols-2">
      <div className="flex flex-col px-5 py-4 md:px-10">
        <Link className="flex h-11 items-center gap-2 self-start text-lg font-semibold tracking-[-0.01em]" href="/" translate="no">
          <Image alt="" height={32} src="/ortho_icon_s.png" width={32} />
          OrthoAssist
        </Link>
        <div className="flex flex-1 items-center justify-center py-10 duration-500 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none">
          {children}
        </div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <Image
          alt=""
          className="object-cover [mask-image:linear-gradient(to_right,transparent,#000_30%)]"
          fill
          priority
          sizes="50vw"
          src="/landing/film-hand.webp"
        />
      </div>
    </main>
  );
}
