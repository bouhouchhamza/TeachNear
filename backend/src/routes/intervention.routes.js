import {Router} from 'express';

import {protect} from '../middlewares/auth.middleware.js';
import { authorizeRoles} from '../middlewares/role.middleware.js'
import { validate } from '../middlewares/validate.middleware.js';
import { createInterventionSchema } from '../validators/intervention.validator.js';
import { createInterventionController, getInterventionsController } from '../controllers/intervention.controller.js';

const router = Router();

router.use(protect,authorizeRoles('client'));
router.post('/', validate(createInterventionSchema), createInterventionController);
router.get('/', getInterventionsController);
export default router;