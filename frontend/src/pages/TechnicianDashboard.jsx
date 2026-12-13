import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import LocationCard from "@/components/technician/LocationCard";
import ActiveInterventionCard from "@/components/technician/ActiveInterventionCard";
import NearbyInterventions from "@/components/technician/NearbyInterventions";
import AvailabilityCard from "@/components/technician/AvailabilityCard";

import useTechnicianLocation from "@/hooks/useTechnicianLocation";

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

export default function TechnicianDashboard() {
  const { user, updateUser, logout } = useAuth();
  const queryClient = useQueryClient();

  const isAvailable = user?.availability ?? false;

  // GPS location mutation
  const updateLocationMutation = useMutation({
    mutationFn: updateTechnicianLocation,
  });

  const {
    currentLocation,
    isGettingLocation,
    locationError,
    isTracking,
    hasSavedLocation,
    handleStartTracking,
    handleStopTracking,
  } = useTechnicianLocation(updateLocationMutation, () => {
    queryClient.invalidateQueries({
      queryKey: ["available-interventions"],
    });
  });

  // Availability mutation
  const availabilityMutation = useMutation({
    mutationFn: updateTechnicianAvailability,
    onSuccess: (data) => {
      updateUser({
        availability: data.technician.availability,
      });
    },
  });

  // Active intervention query
  const activeInterventionQuery = useQuery({
    queryKey: ["active-intervention"],
    queryFn: getActiveIntervention,
    enabled: !!user,
  });

  const activeIntervention =
    activeInterventionQuery.data?.intervention ?? null;

  // Nearby interventions query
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

  const interventions =
    interventionsQuery.data?.interventions ?? [];

  // Accept intervention mutation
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

  // Start intervention mutation
  const startMutation = useMutation({
    mutationFn: startIntervention,
    onSuccess: (data) => {
      queryClient.setQueryData(["active-intervention"], {
        success: true,
        intervention: data.intervention,
      });
    },
  });

  // Complete intervention mutation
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

  return (
    <div className="technician-dashboard">
      <section className="technician-header">
        <div>
          <p className="eyebrow">TECHNICIAN SPACE</p>
          <h1>Technician Dashboard</h1>
          <p>Manage your interventions and location.</p>
        </div>

        <button
          className="button-secondary"
          type="button"
          onClick={logout}
        >
          Log out
        </button>
      </section>

      <LocationCard
        currentLocation={currentLocation}
        isTracking={isTracking}
        isGettingLocation={isGettingLocation}
        locationError={locationError}
        isSavingLocation={updateLocationMutation.isPending}
        isLocationSaved={hasSavedLocation}
        locationSaveError={
          updateLocationMutation.error?.response?.data?.message ||
          (updateLocationMutation.isError
            ? "Failed to update location."
            : "")
        }
        onStartTracking={handleStartTracking}
        onStopTracking={handleStopTracking}
      />

      <AvailabilityCard
        isAvailable={isAvailable}
        isUpdating={availabilityMutation.isPending}
        errorMessage={
          availabilityMutation.isError
            ? availabilityMutation.error?.response?.data?.message ||
              "Failed to update availability."
            : ""
        }
        onToggle={() => availabilityMutation.mutate(!isAvailable)}
      />

      <ActiveInterventionCard
        intervention={activeIntervention}
        isLoading={activeInterventionQuery.isPending}
        isError={activeInterventionQuery.isError}
        isStarting={startMutation.isPending}
        isCompleting={completeMutation.isPending}
        onStart={(id) => startMutation.mutate(id)}
        onComplete={(id) => completeMutation.mutate(id)}
        startError={
          startMutation.isError
            ? startMutation.error?.response?.data?.message ||
              "Failed to start."
            : ""
        }
        completeError={
          completeMutation.isError
            ? completeMutation.error?.response?.data?.message ||
              "Failed to complete."
            : ""
        }
      />

      <NearbyInterventions
        isAvailable={isAvailable}
        isActiveLoading={activeInterventionQuery.isPending}
        isActiveError={activeInterventionQuery.isError}
        activeIntervention={activeIntervention}
        isTracking={isTracking}
        hasSavedLocation={hasSavedLocation}
        isLoading={interventionsQuery.isPending}
        isError={interventionsQuery.isError}
        errorMessage={interventionsQuery.error?.response?.data?.message}
        interventions={interventions}
        isAccepting={acceptMutation.isPending}
        acceptSuccess={acceptMutation.isSuccess}
        acceptError={
          acceptMutation.isError
            ? acceptMutation.error?.response?.data?.message ||
              "Failed to accept intervention."
            : ""
        }
        onAccept={(id) => acceptMutation.mutate(id)}
      />
    </div>
  );
}
