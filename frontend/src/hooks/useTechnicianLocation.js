import { useEffect, useRef, useState } from "react";

const LOCATION_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 10000,
};

const MINIMUM_MOVEMENT = 50;

function calculateDistance(pointA, pointB) {
  const earthRadius = 6371000;
  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(
    pointB.latitude - pointA.latitude
  );
  const longitudeDifference = toRadians(
    pointB.longitude - pointA.longitude
  );

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(pointA.latitude)) *
      Math.cos(toRadians(pointB.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    earthRadius *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

export default function useTechnicianLocation(updateLocationMutation, onLocationSaved) {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [hasSavedLocation, setHasSavedLocation] = useState(false);

  const watchIdRef = useRef(null);
  const lastSentLocationRef = useRef(null);
  const isSavingLocationRef = useRef(false);
  const sessionIdRef = useRef(0);

  const handleStartTracking = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported.");
      return;
    }

    if (watchIdRef.current !== null) return;

    const sessionId = ++sessionIdRef.current;

    setLocationError("");
    setHasSavedLocation(false);
    setIsGettingLocation(true);
    lastSentLocationRef.current = null;
    isSavingLocationRef.current = false;

    updateLocationMutation.reset();

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        if (sessionId !== sessionIdRef.current) return;

        setIsGettingLocation(false);

        const locationData = {
          longitude: position.coords.longitude,
          latitude: position.coords.latitude,
        };

        setCurrentLocation(locationData);

        const previousLocation = lastSentLocationRef.current;

        const movedEnough =
          !previousLocation ||
          calculateDistance(previousLocation, locationData) >=
            MINIMUM_MOVEMENT;

        if (!movedEnough || isSavingLocationRef.current) return;

        isSavingLocationRef.current = true;

        updateLocationMutation.mutate(locationData, {
          onSuccess: () => {
            if (sessionId !== sessionIdRef.current) return;

            lastSentLocationRef.current = locationData;
            setHasSavedLocation(true);
            onLocationSaved?.();
          },
          onError: () => {
            if (sessionId !== sessionIdRef.current) return;

            lastSentLocationRef.current = null;
          },
          onSettled: () => {
            if (sessionId !== sessionIdRef.current) return;

            isSavingLocationRef.current = false;
          },
        });
      },
      (error) => {
        if (sessionId !== sessionIdRef.current) return;

        setIsGettingLocation(false);

        if (error.code === 1) {
          setLocationError("You denied location permission.");

          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;

          sessionIdRef.current += 1;
          isSavingLocationRef.current = false;

          setIsTracking(false);
          setHasSavedLocation(false);
          setCurrentLocation(null);
        } else if (error.code === 2) {
          setLocationError("Your location is unavailable.");
        } else if (error.code === 3) {
          setLocationError("Location request timed out.");
        }
      },
      LOCATION_OPTIONS
    );

    watchIdRef.current = watchId;
    setIsTracking(true);
  };

  const handleStopTracking = () => {
    sessionIdRef.current += 1;

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    isSavingLocationRef.current = false;
    lastSentLocationRef.current = null;

    setIsTracking(false);
    setIsGettingLocation(false);
    setHasSavedLocation(false);
    setLocationError("");
    setCurrentLocation(null);

    updateLocationMutation.reset();
  };

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;

      if (
        watchIdRef.current !== null &&
        navigator.geolocation
      ) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  return {
    currentLocation,
    isGettingLocation,
    locationError,
    isTracking,
    hasSavedLocation,
    handleStartTracking,
    handleStopTracking,
  };
}
