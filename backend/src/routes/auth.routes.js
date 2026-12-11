import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
const router = Router();
import { protect } from "../middlewares/auth.middleware.js";

router.post("/login", login);

router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    user: req.user,
  });
});

export default router;
