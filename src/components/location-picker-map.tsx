import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet icon paths in Vite
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  communityName: string;
  onChange: (lat: number, lng: number) => void;
}

export default function LocationPickerMap({
  lat,
  lng,
  communityName,
  onChange,
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!mapRef.current) {
      const initialLat = isNaN(lat) || lat === 0 ? -13.98 : lat;
      const initialLng = isNaN(lng) || lng === 0 ? 33.78 : lng;

      const map = L.map(containerRef.current).setView([initialLat, initialLng], 9);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/">OSM</a>',
        maxZoom: 18,
      }).addTo(map);

      const marker = L.marker([initialLat, initialLng], { draggable: true }).addTo(map);
      marker
        .bindPopup(`<b>${communityName || "Selected Location"}</b><br/>Drag or click map to move`)
        .openPopup();

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onChange(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
      });

      map.on("click", (e: L.LeafletMouseEvent) => {
        marker.setLatLng(e.latlng);
        marker.setPopupContent(
          `<b>${communityName || "Selected Location"}</b><br/>${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`,
        );
        onChange(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });

      mapRef.current = map;
      markerRef.current = marker;
    } else {
      const validLat = isNaN(lat) || lat === 0 ? -13.98 : lat;
      const validLng = isNaN(lng) || lng === 0 ? 33.78 : lng;
      markerRef.current?.setLatLng([validLat, validLng]);
      mapRef.current.panTo([validLat, validLng]);
    }

    return () => {
      // Don't teardown eagerly on hot re-renders, but teardown on unmount
    };
  }, [lat, lng, communityName, onChange]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-lg border border-border shadow-sm">
      <div ref={containerRef} className="h-64 w-full z-0" />
      <div className="absolute bottom-2 left-2 z-10 bg-background/90 px-2 py-1 rounded text-xs text-foreground backdrop-blur border border-border">
        Click map or drag pin to update GPS:{" "}
        <span className="font-mono font-semibold text-primary">
          {lat}, {lng}
        </span>
      </div>
    </div>
  );
}
