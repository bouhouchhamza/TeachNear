import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import clientRoutes from "./routes/client.routes.js";
import interventionRoute from "./routes/intervention.routes.js";
import technicianRoutes from './routes/technician.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/client/interventions", interventionRoute);
app.use("/api/client", clientRoutes);
app.use('/api/technician', technicianRoutes)
export default app;
