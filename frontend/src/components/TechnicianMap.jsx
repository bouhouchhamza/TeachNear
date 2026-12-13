import { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_POSITION = [30.4827, -9.581];
const RECENTER_DISTANCE = 50;

function calculateDistance(pointA, pointB) {
  const earthRadius = 6371000;
  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(pointB[0] - pointA[0]);
  const longitudeDifference = toRadians(pointB[1] - pointA[1]);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(pointA[0])) *
      Math.cos(toRadians(pointB[0])) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    earthRadius *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function RecenterMap({ currentLocation }) {
  const map = useMap();
  const previousPositionRef = useRef(null);

  useEffect(() => {
    if (!currentLocation) return;

    const latitude = Number(currentLocation.latitude);
    const longitude = Number(currentLocation.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return;
    }

    const nextPosition = [latitude, longitude];
    const previousPosition = previousPositionRef.current;

    if (
      !previousPosition ||
      calculateDistance(previousPosition, nextPosition) >= RECENTER_DISTANCE
    ) {
      map.setView(nextPosition, 15);
      previousPositionRef.current = nextPosition;
    }
  }, [currentLocation, map]);

  return null;
}

export default function TechnicianMap({ currentLocation }) {
  const hasValidLocation =
    currentLocation &&
    Number.isFinite(Number(currentLocation.latitude)) &&
    Number.isFinite(Number(currentLocation.longitude)) &&
    Number(currentLocation.latitude) >= -90 &&
    Number(currentLocation.latitude) <= 90 &&
    Number(currentLocation.longitude) >= -180 &&
    Number(currentLocation.longitude) <= 180;

  const position = hasValidLocation
    ? [
        Number(currentLocation.latitude),
        Number(currentLocation.longitude),
      ]
    : DEFAULT_POSITION;

  return (
    <div className="technician-map">
      <MapContainer
        center={DEFAULT_POSITION}
        zoom={13}
        scrollWheelZoom
        style={{
          height: "clamp(260px, 45vw, 400px)",
          width: "100%",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hasValidLocation && (
          <>
            <Marker position={position}>
              <Popup>Your current location</Popup>
            </Marker>

            <RecenterMap currentLocation={currentLocation} />
          </>
        )}
      </MapContainer>
    </div>
  );
}
