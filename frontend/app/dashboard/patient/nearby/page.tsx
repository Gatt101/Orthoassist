"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, Loader2, MapPin, Phone, RefreshCw } from "lucide-react";

import { Page } from "@/components/layout/Page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { NearbyCareCenterLive, NearbyResponse } from "@/lib/data/types";

type LocationState =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "loading"; lat: number; lon: number }
  | { status: "done"; data: NearbyResponse }
  | { status: "error"; message: string };

export default function PatientNearbyPage() {
  const [state, setState] = useState<LocationState>({ status: "idle" });
  const [radiusKm, setRadiusKm] = useState(15);

  const fetchNearby = useCallback(
    async (lat?: number, lon?: number) => {
      const params = new URLSearchParams();
      if (lat !== undefined && lon !== undefined) {
        params.set("lat", lat.toFixed(6));
        params.set("lon", lon.toFixed(6));
      }
      params.set("radius", String(radiusKm * 1000));

      setState(
        lat !== undefined && lon !== undefined
          ? { status: "loading", lat, lon }
          : { status: "locating" }
      );

      try {
        const resp = await fetch(`/api/nearby?${params.toString()}`);
        if (!resp.ok) throw new Error("Failed to fetch nearby centers");
        const data: NearbyResponse = await resp.json();
        setState({ status: "done", data });
      } catch (err) {
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "Unknown error",
        });
      }
    },
    [radiusKm]
  );

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      // No geolocation support → fall back to IP
      fetchNearby();
      return;
    }

    setState({ status: "locating" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchNearby(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        // Permission denied or error → use IP-based
        fetchNearby();
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [fetchNearby]);

  // Auto-trigger on mount
  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const busy = state.status === "locating" || state.status === "loading" || state.status === "idle";

  return (
    <Page
      actions={
        <div className="flex items-center gap-2">
          <select
            aria-label="Search radius"
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            value={radiusKm}
          >
            {[5, 10, 15, 25, 50].map((km) => (
              <option key={km} value={km}>
                Within {km} km
              </option>
            ))}
          </select>
          <Button disabled={busy} onClick={requestLocation}>
            {busy ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            Refresh
          </Button>
        </div>
      }
      description="Orthopedic care around your location"
      title="Nearby care"
    >
      {busy ? (
        <Card className="flex items-center gap-3 text-muted-foreground" role="status">
          <Loader2 className="size-5 animate-spin text-machine" />
          {state.status === "loading" ? "Searching for orthopedic care near you" : "Finding your location"}
        </Card>
      ) : null}

      {state.status === "error" ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-destructive" role="alert">
          <p className="text-destructive">{state.message}</p>
          <Button onClick={requestLocation} variant="outline">
            Try again
          </Button>
        </Card>
      ) : null}

      {state.status === "done" ? (
        <>
          <LocationNote data={state.data} />
          {state.data.centers.length > 0 ? (
            <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {state.data.centers.map((center) => (
                <CenterCard center={center} key={center.id} />
              ))}
            </ul>
          ) : (
            <Card className="mt-4 text-muted-foreground">
              No orthopedic care within {state.data.radiusKm} km. Try a wider radius.
            </Card>
          )}
        </>
      ) : null}
    </Page>
  );
}

const LOCATION_SOURCE: Record<NearbyResponse["locationUsed"], string> = {
  default: "a default location",
  gps: "your device location",
  ip: "your network location",
};

function LocationNote({ data }: { data: NearbyResponse }) {
  return (
    <p className="text-muted-foreground">
      {data.centers.length} found within {data.radiusKm} km of {LOCATION_SOURCE[data.locationUsed]}{" "}
      <span className="font-mono text-sm">
        ({data.latitude.toFixed(4)}, {data.longitude.toFixed(4)})
      </span>
    </p>
  );
}

function CenterCard({ center }: { center: NearbyCareCenterLive }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${center.latitude},${center.longitude}`;

  return (
    <li className="flex flex-col rounded-xl border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg leading-snug tracking-[-0.01em]">{center.name}</h2>
        <p className="whitespace-nowrap tabular-nums text-muted-foreground">{center.distanceKm} km</p>
      </div>
      <p className="mt-1 text-muted-foreground">{center.specialty}</p>

      <ul className="mb-6 mt-4 grid gap-2 text-[15px] [&_svg]:mt-1 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground [&>li]:flex [&>li]:gap-3">
        {center.address ? (
          <li>
            <MapPin strokeWidth={1.5} />
            {center.address}
          </li>
        ) : null}
        {center.openingHours ? (
          <li>
            <Clock strokeWidth={1.5} />
            {center.openingHours}
          </li>
        ) : null}
        {center.phone ? (
          <li>
            <Phone strokeWidth={1.5} />
            <a className="underline underline-offset-4" href={`tel:${center.phone}`}>
              {center.phone}
            </a>
          </li>
        ) : null}
      </ul>

      <div className="mt-auto flex gap-2">
        <Button asChild>
          <a href={mapsUrl} rel="noopener noreferrer" target="_blank">
            Open in Maps
          </a>
        </Button>
        {center.website ? (
          <Button asChild variant="outline">
            <a href={center.website} rel="noopener noreferrer" target="_blank">
              Website
            </a>
          </Button>
        ) : null}
      </div>
    </li>
  );
}
