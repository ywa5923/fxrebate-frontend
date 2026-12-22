"use client";

import { useEffect, useRef, useState } from "react";
import * as maptiler from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";
import type { BrokerDetails } from "./broker-details";
import styles from "./details.module.css";

type HeadquartersLocation = BrokerDetails["head_quarters"][number];

function hasValidCoordinates(location: HeadquartersLocation) {
  return (
    typeof location.latitude === "number" && Number.isFinite(location.latitude) &&
    Math.abs(location.latitude) <= 90 &&
    typeof location.longitude === "number" && Number.isFinite(location.longitude) &&
    Math.abs(location.longitude) <= 180
  );
}

export default function HeadquartersMap({ locations }: {
  locations: BrokerDetails["head_quarters"];
}) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const [runtimeMapError, setRuntimeMapError] = useState<{
    coordinates: string;
    message: string;
  } | null>(null);
  const coordinates = locations
    .filter(hasValidCoordinates)
    .map(({ latitude, longitude }) => `${latitude},${longitude}`)
    .join(";");
  const unmappedCountries = locations
    .filter((location) => !hasValidCoordinates(location))
    .map(({ label }) => label);
  const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY?.trim();
  const mapError = !coordinates
    ? `No map coordinates for: ${unmappedCountries.join(", ") || "the headquarters countries"}.`
    : !apiKey
      ? "MapTiler API key is missing."
      : unmappedCountries.length
        ? `No map coordinates for: ${unmappedCountries.join(", ")}.`
      : runtimeMapError?.coordinates === coordinates
        ? runtimeMapError.message
        : null;

  useEffect(() => {
    const container = mapContainer.current;
    if (!container || !coordinates || !apiKey) return;

    const points = coordinates.split(";").flatMap((point) => {
      const pair = point.split(",").map((value) => value.trim());
      if (pair.length !== 2 || pair.some((value) => !value)) return [];

      const [lat, lng] = pair.map(Number);
      if (
        !Number.isFinite(lat) || Math.abs(lat) > 90 ||
        !Number.isFinite(lng) || Math.abs(lng) > 180
      ) return [];

      return [[lng, lat] satisfies [number, number]];
    });
    if (points.length === 0) return;

    const bounds = new maptiler.LngLatBounds();
    for (const point of points) bounds.extend(point);

    const map = new maptiler.Map({
      container,
      apiKey,
      style: maptiler.MapStyle.STREETS,
      center: bounds.getCenter(),
      zoom: 2,
      navigationControl: false,
      touchZoomRotate: true,
      dragRotate: false,
      touchPitch: true,
      scrollZoom: false,
      trackResize: false,
    });

    map.on("error", (event) => {
      const message = event.error instanceof Error
        ? event.error.message
        : "MapTiler could not load the map.";
      setRuntimeMapError({
        coordinates,
        message: message.split(apiKey).join("[redacted]"),
      });
    });

    function fitMap() {
      const containerWidth = container?.clientWidth ?? 0;
      if (!containerWidth || !map.isStyleLoaded()) return;
      const isMobile = containerWidth < 480;
      map.fitBounds(bounds, {
        padding: isMobile ? 20 : 50,
        maxZoom: points.length === 1 ? (isMobile ? 3 : 4) : (isMobile ? 12 : 15),
        duration: 0,
      });
    }

    map.once("load", () => {
      for (const point of points) {
        new maptiler.Marker({ color: "#FF0000" }).setLngLat(point).addTo(map);
      }
      fitMap();
    });

    const observer = new ResizeObserver(() => {
      map.resize();
      fitMap();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [coordinates, apiKey]);

  return (
    <div
      ref={mapContainer}
      className={styles.map}
      role="region"
      aria-label={`Headquarters map: ${locations.map(({ label }) => label).join(", ")}`}
    >
      {mapError && <p className={styles.mapError} role="status">{mapError}</p>}
    </div>
  );
}
