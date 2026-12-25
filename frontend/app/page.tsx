import type { Metadata } from "next";

import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "OrthoAssist | Orthopedic X-ray reports, already drafted",
  description:
    "OrthoAssist marks likely fractures on hand and leg X-rays, grades the urgency and drafts the report for a clinician to review.",
};

export default function HomePage() {
  return <LandingPage />;
}
