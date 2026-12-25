"use client";

import { useUser } from "@clerk/nextjs";
import { motion, useReducedMotion } from "motion/react";
import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DASHBOARD_ROUTES,
  ROLE_COOKIE_NAME,
  type AppRole,
} from "@/lib/constants";
import { parseRole } from "@/lib/rbac";

type CardDefinition = {
  points: string[];
  role: AppRole;
  title: string;
};

const cards: CardDefinition[] = [
  {
    points: [
      "Cases sorted by urgency",
      "Patient history and reports in one place",
      "Decision support for orthopedic follow-up",
    ],
    role: "doctor",
    title: "Doctor",
  },
  {
    points: [
      "Your report in plain language",
      "How urgent it is and what to do next",
      "Orthopedic care near you",
    ],
    role: "patient",
    title: "Patient",
  },
];

function readExistingRole(user: ReturnType<typeof useUser>["user"]): AppRole | null {
  if (!user) {
    return null;
  }

  const unsafeRole = parseRole(
    (user.unsafeMetadata as Record<string, unknown> | undefined)?.role
  );
  if (unsafeRole) {
    return unsafeRole;
  }

  const publicRole = parseRole(
    (user.publicMetadata as Record<string, unknown> | undefined)?.role
  );
  if (publicRole) {
    return publicRole;
  }

  return null;
}

export function RoleSelectionScreen() {
  const prefersReducedMotion = useReducedMotion();
  const { isLoaded, user } = useUser();
  const [selectedRole, setSelectedRole] = useState<AppRole | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const existingRole = useMemo(() => readExistingRole(user), [user]);

  const handleSelectRole = async (role: AppRole) => {
    if (!isLoaded || !user) {
      return;
    }

    setSelectedRole(role);
    setErrorMessage(null);

    try {
      const unsafeMetadata = (user.unsafeMetadata ?? {}) as Record<string, unknown>;
      await user.update({
        unsafeMetadata: {
          ...unsafeMetadata,
          role,
        },
      });

      // eslint-disable-next-line react-hooks/immutability
      document.cookie = `${ROLE_COOKIE_NAME}=${role}; Path=/; Max-Age=2592000; SameSite=Lax`;

      await user.reload();
      window.location.assign(DASHBOARD_ROUTES[role]);
    } catch {
      setErrorMessage("Unable to save role right now. Please try again.");
      setSelectedRole(null);
    }
  };

  return (
    <main className="dark flex min-h-dvh items-center justify-center bg-background px-5 py-12 text-foreground">
      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="max-w-[14ch] text-[40px] leading-[1.05] tracking-[-0.03em] sm:text-[56px]">
          Who will be reading?
        </h1>
        <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
          The same film reads differently for a doctor and a patient. Pick your workspace, you can change it later.
          {existingRole ? ` You are set up as a ${existingRole} now.` : null}
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {cards.map((card) => (
            <article className="flex flex-col rounded-xl border bg-card p-6 md:p-8" key={card.role}>
              <h2 className="text-2xl tracking-[-0.02em]">{card.title}</h2>
              <ul className="mb-8 mt-4 grid gap-3 text-muted-foreground">
                {card.points.map((point) => (
                  <li className="flex gap-3" key={point}>
                    <span aria-hidden className="mt-2 size-2.5 shrink-0 rounded-[2px] border-2 border-machine" />
                    {point}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-auto h-12 text-base"
                disabled={Boolean(selectedRole)}
                onClick={() => void handleSelectRole(card.role)}
                type="button"
              >
                {selectedRole === card.role ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Saving…
                  </>
                ) : (
                  `Continue as ${card.role}`
                )}
              </Button>
            </article>
          ))}
        </div>

        {errorMessage ? (
          <p className="mt-6 text-destructive" role="alert">
            {errorMessage}
          </p>
        ) : null}
      </motion.section>
    </main>
  );
}
