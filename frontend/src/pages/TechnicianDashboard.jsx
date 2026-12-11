import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import {
  updateTechnicianLocation,
  getAvailableInterventions,
  acceptIntervention,
  updateTechnicianAvailability,
  getActiveIntervention,
  startIntervention,
  completeIntervention,
} from "@/services/technician.service";
import { useAuth } from "@/hooks/useAuth";
const calculateDistance = (pointA, pointB) => {
  const R = 6371000;
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const lat1 = toRadians(pointA.latitude);
  const lat2 = toRadians(pointB.latitude);

  const deltalat = toRadians(pointB.latitude - pointA.latitude);
  const deltLang = toRadians(pointB.longitude - pointA.longitude);
  const a =
    Math.sin(deltalat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltLang / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
export default function TechnicianDashboard() {
  const { user, updateUser } = useAuth();
  const isAvailable = user?.availability ?? false;
  const availabilityMutation = useMutation({
    mutationFn: updateTechnicianAvailability,
    onSuccess: (data) => {
      updateUser({
        availability: data.technician.availability,
      });
    },
  });
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [hasSavedLocation, setHasSavedLocation] = useState(false);
  const watchIdRef = useRef(null);
  const lastSentLocationRef = useRef(null);
  const isSavingLocationRef = useRef(false);
  const queryClient = useQueryClient();
  const activeInterventionQuery = useQuery({
    queryKey: ["active-intervention"],
    queryFn: getActiveIntervention,
    enabled: !!user,
  });
  const activeIntervention = activeInterventionQuery.data?.intervention ?? null;
  const updateLocationMutation = useMutation({
    mutationFn: updateTechnicianLocation,
    onSuccess: () => {
      if (watchIdRef.current === null) return;
      setHasSavedLocation(true);
      queryClient.invalidateQueries({
        queryKey: ["available-interventions"],
      });
    },
  });
  const interventionsQuery = useQuery({
    queryKey: ["available-interventions"],
    queryFn: getAvailableInterventions,
    enabled:
      isTracking &&
      hasSavedLocation &&
      isAvailable &&
      !activeIntervention &&
      !activeInterventionQuery.isPending &&
      !activeInterventionQuery.isError,
  });
  const acceptMutation = useMutation({
    mutationFn: acceptIntervention,
    onSuccess: (data) => {
      queryClient.setQueryData(["active-intervention"], {
        success: true,
        intervention: data.intervention,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["available-interventions"],
      });
    },
  });
  const startMutation = useMutation({
    mutationFn: startIntervention,
    onSuccess: (data) => {
      queryClient.setQueryData(["active-intervention"], {
        success: true,
        intervention: data.intervention,
      });
    },
  });
  const completeMutation = useMutation({
    mutationFn: completeIntervention,
    onSuccess: () => {
      queryClient.setQueryData(["active-intervention"], {
        success: true,
        intervention: null,
      });
      queryClient.invalidateQueries({
        queryKey: ["active-intervention"],
      });
      queryClient.invalidateQueries({
        queryKey: ["available-interventions"],
      });
    },
  });
  const interventions = interventionsQuery.data?.interventions ?? [];
  const handleStartTracking = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported");
      return;
    }
    if (watchIdRef.current !== null) return;

    setLocationError("");
    setHasSavedLocation(false);
    setIsGettingLocation(true);
    lastSentLocationRef.current = null;
    updateLocationMutation.reset();

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setIsGettingLocation(false);

        const locationData = {
          longitude: position.coords.longitude,
          latitude: position.coords.latitude,
        };
        const previousLocation = lastSentLocationRef.current;

        const movedEnough =
          !previousLocation ||
          calculateDistance(previousLocation, locationData) >= 50;
        if (!movedEnough || isSavingLocationRef.current) return;

        isSavingLocationRef.current = true;
        updateLocationMutation.mutate(locationData, {
          onSuccess: () => {
            lastSentLocationRef.current = locationData;
          },
          onError: () => {
            lastSentLocationRef.current = null;
          },
          onSettled: () => {
            isSavingLocationRef.current = false;
          },
        });
      },
      (error) => {
        setIsGettingLocation(false);
        if (error.code === 1) {
          setLocationError("You denied location permission.");
          navigator.geolocation.clearWatch(watchId);
          watchIdRef.current = null;
          setIsTracking(false);
          setHasSavedLocation(false);
        } else if (error.code === 2) {
          setLocationError("Your location is unavailable.");
        } else if (error.code === 3) {
          setLocationError("Location request timed out.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      },
    );
    watchIdRef.current = watchId;
    setIsTracking(true);
  };
  const handleStopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setIsGettingLocation(false);
    setHasSavedLocation(false);
    lastSentLocationRef.current = null;
    setLocationError("");
    updateLocationMutation.reset();
  };
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);
  return (
    <div className="technician-dashboard">
      <section>
        <h1>Technician Dashboard</h1>
        <p>Manage your interventions and location.</p>
      </section>
      <section>
        <h2>My location</h2>
        <p>Share your current location to find nearby intervention.</p>
        <button
          type="button"
          onClick={isTracking ? handleStopTracking : handleStartTracking}
        >
          {isTracking ? "Stop Location Tracking" : "Start Location Tracking"}
        </button>
        <div>
          <p>Availability: {isAvailable ? "Available" : "Unavailable"}</p>
          <button
            type="button"
            disabled={availabilityMutation.isPending}
            onClick={() => availabilityMutation.mutate(!isAvailable)}
          >
            {availabilityMutation.isPending
              ? "Updating..."
              : isAvailable
                ? "Set Unavailable"
                : "Set Available"}
          </button>
          {availabilityMutation.isError && (
            <p>
              {availabilityMutation.error?.response?.data?.message ||
                "Failed to update availability."}
            </p>
          )}
        </div>
        {isGettingLocation && <p>Getting your location...</p>}
        {updateLocationMutation.isPending && <p>Saving your location...</p>}
        {updateLocationMutation.isSuccess && (
          <p>Location updated successfully!</p>
        )}
        {locationError && <p>{locationError}</p>}
        {updateLocationMutation.isError && (
          <p>
            {updateLocationMutation.error?.response?.data?.message ||
              "Failed to update location."}
          </p>
        )}
      </section>
      <section>
        <h2>My Active Intervention</h2>
        {activeInterventionQuery.isPending ? (
          <p>Checking active intervention</p>
        ) : activeInterventionQuery.isError ? (
          <p>Failed to load active intervention</p>
        ) : activeIntervention ? (
          <article>
            <h3>{activeIntervention.title}</h3>
            <p>{activeIntervention.description}</p>
            <p>Site: {activeIntervention.site?.name || "Unknown"}</p>
            <p>Address: {activeIntervention.site?.address || "Unknown"}</p>
            <p>Status: {activeIntervention.status}</p>
            {activeIntervention.status === "affectee" && (
              <button
                type="button"
                disabled={startMutation.isPending}
                onClick={() => startMutation.mutate(activeIntervention._id)}
              >
                {startMutation.isPending ? "Starting..." : "Start intervention"}
              </button>
            )}
            {activeIntervention.status === "en_cours" && (
              <button
                type="button"
                disabled={completeMutation.isPending}
                onClick={() => completeMutation.mutate(activeIntervention._id)}
              >
                {completeMutation.isPending
                  ? "Completing..."
                  : "Complete Intervention"}
              </button>
            )}
          </article>
        ) : (
          <p>You don't have an active intervention</p>
        )}
        {startMutation.isError && (
          <p>
            {startMutation.error?.response?.data?.message || "Failed to start."}
          </p>
        )}
        {completeMutation.isError && (
          <p>
            {completeMutation.error?.response?.data?.message ||
              "Failed to complete."}
          </p>
        )}
      </section>
      <section>
        <h2>Nearby Interventions</h2>
        {!isAvailable ? (
          <p>
            You are unavailable. Set your availability to search for
            interventions.
          </p>
        ) : activeInterventionQuery.isPending ? (
          <p>Checking active intervention...</p>
        ) : activeInterventionQuery.isError ? (
          <p>Could not verify your active intervention.</p>
        ) : activeIntervention ? (
          <p>You already have an active intervention.</p>
        ) : !isTracking || !hasSavedLocation ? (
          <p>Share your location to find nearby interventions.</p>
        ) : interventionsQuery.isPending ? (
          <p>Loading nearby interventions...</p>
        ) : interventionsQuery.isError ? (
          <p>
            {interventionsQuery.error?.response?.data?.message ||
              "Failed to load nearby interventions."}
          </p>
        ) : interventions.length === 0 ? (
          <p>No Available interventions within 5km.</p>
        ) : (
          interventions.map((intervention) => (
            <article key={intervention._id}>
              <h3>{intervention.title}</h3>
              <p>{intervention.description}</p>
              <p>Site: {intervention.site?.name || "Unknown"}</p>
              <p>Address: {intervention.site?.address || "Unknown"}</p>
              <p>Status: {intervention.status}</p>
              <button
                type="button"
                disabled={acceptMutation.isPending || !isAvailable}
                onClick={() => acceptMutation.mutate(intervention._id)}
              >
                {acceptMutation.isPending
                  ? "Accepting..."
                  : "Accept Intervention"}
              </button>
            </article>
          ))
        )}
        {acceptMutation.isSuccess && <p>Intervention accepted successfully!</p>}
        {acceptMutation.isError && (
          <p>
            {acceptMutation.error?.response?.data?.message ||
              "Failed to accept intervention."}
          </p>
        )}
      </section>
    </div>
  );
}
