import { Router } from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  updateTechnicianLocationSchema,
  updateTechnicianAvailabilitySchema,
} from "../validators/technician.validator.js";
import {
  acceptInterventionController,
  getAvailableInterventionsController,
  updateTechnicianLocationController,
  updateTechnicianAvailabilityController,
  startInterventionController,
  completeInterventionController,
  getActiveInterventionController,
} from "../controllers/technician.controller.js";

const router = Router();
router.use(protect, authorizeRoles("technicien"));
router.get("/active-intervention", getActiveInterventionController);
router.get("/available-interventions", getAvailableInterventionsController);
router.patch(
  "/location",
  validate(updateTechnicianLocationSchema),
  updateTechnicianLocationController,
);
router.patch(
  "/interventions/:interventionId/accept",
  acceptInterventionController,
);
router.patch(
  "/interventions/:interventionId/start",
  startInterventionController,
);
router.patch(
  "/interventions/:interventionId/complete",
  completeInterventionController,
);
router.patch(
  "/availability",
  validate(updateTechnicianAvailabilitySchema),
  updateTechnicianAvailabilityController,
);
export default router;
