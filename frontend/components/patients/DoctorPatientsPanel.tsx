"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Triage } from "@/components/ui/triage";
import type { PatientRecord } from "@/lib/data/types";
import { useAuth } from "@clerk/nextjs";
import { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api";

type DoctorPatientsPanelProps = {
  initialPatients: PatientRecord[];
};

export function DoctorPatientsPanel({ initialPatients }: DoctorPatientsPanelProps) {
  const { getToken } = useAuth();
  const [patients, setPatients] = useState<PatientRecord[]>(initialPatients);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDeletePatient = async (patient: PatientRecord) => {
    const confirmed = window.confirm(
      `Delete case "${patient.name}" (${patient.id})?\n\nThis removes the case, linked reports, and stored files.`
    );
    if (!confirmed || deletingId) {
      return;
    }

    setDeletingId(patient.id);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Authentication required.");
      const response = await fetch(`${API_BASE_URL}/patients/${encodeURIComponent(patient.id)}`, {
        method: "DELETE",
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        let message = "Failed to delete patient.";
        try {
          const payload = (await response.json()) as { detail?: string };
          if (payload.detail && payload.detail.trim()) {
            message = payload.detail.trim();
          }
        } catch {
          // keep default message
        }
        throw new Error(message);
      }

      setPatients((previous) => previous.filter((item) => item.id !== patient.id));
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Failed to delete patient.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid gap-4">
      {error ? (
        <p className="rounded-lg border border-destructive px-4 py-3 text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {patients.length === 0 ? (
        <Card className="text-muted-foreground">No deidentified cases yet. They appear here after their first study.</Card>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {patients.map((patient) => (
            <li
              className="grid gap-x-8 gap-y-3 p-6 transition-colors hover:bg-muted/40 lg:grid-cols-[200px_1fr_96px_auto] lg:items-center"
              key={patient.id}
            >
              <div>
                <h2 className="text-lg tracking-[-0.01em]">{patient.name}</h2>
                <p className="text-sm text-muted-foreground">
                  <span className="font-mono text-xs">{patient.id}</span>, age {patient.age}
                </p>
              </div>
              <div>
                <p className="max-w-[60ch]">{patient.summary}</p>
                <p className="mt-1 text-sm tabular-nums text-muted-foreground">Last study {patient.lastStudy}</p>
              </div>
              <Triage level={patient.riskLevel} />
              <Button
                aria-label={`Delete ${patient.name}`}
                className="-ml-3 justify-self-start text-muted-foreground hover:text-destructive lg:ml-0"
                disabled={deletingId === patient.id}
                onClick={() => void onDeletePatient(patient)}
                size="sm"
                variant="ghost"
              >
                {deletingId === patient.id ? "Deleting…" : "Delete"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
