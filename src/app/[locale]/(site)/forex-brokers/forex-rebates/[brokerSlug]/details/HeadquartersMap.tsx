"use client";

import { useEffect, useRef } from "react";
import * as maptiler from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";
import type { BrokerDetails } from "./broker-details";
import styles from "./details.module.css";

export default function HeadquartersMap({ locations }: {
  locations: BrokerDetails["broker_profile"]["headquarters"];
}) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const coordinates = locations.map((location) => location.coordinates).join(";");

  useEffect(() => {
    const container = mapContainer.current;
    const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
    if (!container || !apiKey || !coordinates) return;

    const points = coordinates.split(";").flatMap((point) => {
      const pair = point.split(",").map((value) => value.trim());
      if (pair.length !== 2 || pair.some((value) => !value)) return [];
      const [lat, lng] = pair.map(Number);
      if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) return [];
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

    function fitMap() {
      if (!container?.clientWidth || !map.isStyleLoaded()) return;
      const isMobile = container.clientWidth < 480;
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
  }, [coordinates]);

  return (
    <div
      ref={mapContainer}
      className={styles.map}
      role="region"
      aria-label={`Headquarters map: ${locations.map(({ country }) => country).join(", ")}`}
    />
  );
}
