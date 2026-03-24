"use client";

import "leaflet/dist/leaflet.css";

import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

import { KebabItem } from "@/types/kebab";

type FranceMapProps = {
  items: KebabItem[];
  userPosition?: { lat: number; lng: number };
  selectedId?: string;
  onSelect: (id: string) => void;
};

const kebabIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const unverifiedKebabIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-grey.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const userIcon = L.divIcon({
  className: "",
  html: '<div style="width:16px;height:16px;border-radius:9999px;background:#0ea5e9;border:3px solid white;box-shadow:0 0 0 3px #0ea5e9"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function RecenterOnUser({
  userPosition,
}: {
  userPosition?: { lat: number; lng: number };
}) {
  const map = useMap();

  useEffect(() => {
    if (userPosition) {
      map.setView([userPosition.lat, userPosition.lng], 11);
    }
  }, [map, userPosition]);

  return null;
}

export function FranceMap({
  items,
  userPosition,
  selectedId,
  onSelect,
}: FranceMapProps) {
  return (
    <MapContainer
      center={[46.603354, 1.888334]}
      zoom={6}
      scrollWheelZoom
      className="h-[420px] w-full rounded-2xl border border-orange-200"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <RecenterOnUser userPosition={userPosition} />

      {userPosition ? (
        <Marker position={[userPosition.lat, userPosition.lng]} icon={userIcon}>
          <Popup>Tu es ici</Popup>
        </Marker>
      ) : null}

      {items.map((kebab) => (
        <Marker
          key={kebab.id}
          position={[kebab.latitude, kebab.longitude]}
          icon={kebab.isValidated ? kebabIcon : unverifiedKebabIcon}
          eventHandlers={{
            click: () => onSelect(kebab.id),
          }}
        >
          <Popup>
            <div className="space-y-1">
              <p className="font-semibold">{kebab.name}</p>
              <p className="text-sm text-neutral-700">{kebab.city}</p>
              <p className="text-sm">
                {kebab.priceVerified
                  ? `${kebab.price.toFixed(2)} EUR`
                  : "Prix inconnu"}
              </p>
              <button
                type="button"
                className="rounded-full border border-neutral-300 px-2 py-1 text-xs"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onSelect(kebab.id);
                }}
              >
                Selectionner pour modifier
              </button>
              {selectedId === kebab.id ? (
                <p className="text-xs text-orange-600">Selectionne</p>
              ) : null}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
