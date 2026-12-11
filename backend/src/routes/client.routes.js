import { Router } from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import {
  getClientSectors,
  getClientSites,
  createSiteController,
  updateSiteController,
  deleteSiteController,
} from "../controllers/client.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createSiteSchema,
  updateSiteSchema,
} from "../validators/site.validator.js";
const router = Router();
router.use(protect, authorizeRoles("client"));
router.post("/sites", validate(createSiteSchema), createSiteController);
router.patch("/sites/:siteId", validate(updateSiteSchema), updateSiteController);
router.delete('/sites/:siteId', deleteSiteController)
router.get("/sectors", getClientSectors);
router.get("/sites", getClientSites);
export default router;
