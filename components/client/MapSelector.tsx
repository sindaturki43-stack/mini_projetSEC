"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Correction d'un bug d'affichage des icônes Leaflet avec Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Composant pour recentrer la carte quand la position change
function RecenterMap({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(position, 17); // Force le recentrage
  }, [position, map]);
  return null;
}

// Composant pour gérer les clics sur la carte
function LocationMarker({ position, setPosition, setAddress }: any) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.display_name) setAddress(data.display_name);
        });
    },
  });

  return position === null ? null : <Marker position={position} />;
}

export default function MapSelector({ 
  // 👇 COORDONNÉES EXACTES DE LA SEC
  initialPosition = [36.450536, 10.7207387], 
  onAddressChange 
}: { 
  initialPosition?: [number, number], 
  onAddressChange: (address: string) => void 
}) {
  const [position, setPosition] = useState<[number, number]>(initialPosition);

  return (
    <div className="h-64 w-full overflow-hidden rounded-lg border border-gray-300">
      <MapContainer
        center={position}
        zoom={17} 
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* 👇 Ce composant force la carte à se recentrer */}
        <RecenterMap position={position} />
        <LocationMarker 
          position={position} 
          setPosition={setPosition} 
          setAddress={onAddressChange} 
        />
      </MapContainer>
      <p className="bg-white p-2 text-xs text-gray-500">
        📍 Cliquez sur la carte pour sélectionner votre position exacte.
      </p>
    </div>
  );
}