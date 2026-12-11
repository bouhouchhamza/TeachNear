import { verifyToken } from "../services/token.service.js";

export const protect = (req, res, next) => {
  try {
    const autHeader = req.headers.authorization;
    if (!autHeader || !autHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const token = autHeader.split(" ")[1];
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
        message: 'Invalid or expired token'
    });
  }
};
