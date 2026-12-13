import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/database.js";
import User from "../models/User.js";
import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";

dotenv.config();

const DEMO_PASSWORD = "12345678";

const DEMO_CLIENT = {
  name: "Demo Client",
  email: "client1@test.com",
  role: "client",
};

const DEMO_TECHNICIAN = {
  name: "Demo Technician",
  email: "technicien1@test.com",
  role: "technicien",
};

const SITE_NAME = "TeachNear Demo Site";
const INTERVENTION_TITLE = "Demo Electrical Maintenance";

function getPolygonCenter(geometry) {
  if (geometry?.type !== "Polygon") {
    throw new Error("The selected sector must have Polygon geometry.");
  }

  const outerRing = geometry.coordinates?.[0];

  if (!Array.isArray(outerRing) || outerRing.length < 4) {
    throw new Error("The selected sector has invalid polygon coordinates.");
  }

  // GeoJSON coordinates are [longitude, latitude].
  const points = [...outerRing];

  // Remove the duplicated closing point.
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];

  if (
    firstPoint[0] === lastPoint[0] &&
    firstPoint[1] === lastPoint[1]
  ) {
    points.pop();
  }

  const longitude =
    points.reduce((sum, point) => sum + point[0], 0) / points.length;

  const latitude =
    points.reduce((sum, point) => sum + point[1], 0) / points.length;

  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < -180 ||
    longitude > 180 ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new Error("Could not calculate valid sector coordinates.");
  }

  return [longitude, latitude];
}

async function ensureDemoUser(userData, extraFields = {}) {
  let user = await User.findOne({ email: userData.email });

  if (user && user.role !== userData.role) {
    throw new Error(
      `The email ${userData.email} already belongs to another role.`,
    );
  }

  if (!user) {
    user = new User({
      ...userData,
      password: DEMO_PASSWORD,
      ...extraFields,
    });
  } else {
    user.name = userData.name;
    user.password = DEMO_PASSWORD;

    for (const [key, value] of Object.entries(extraFields)) {
      user[key] = value;
    }
  }

  await user.save();
  return user;
}

async function seedDemo() {
  try {
    await connectDB();

    // 1. Find an existing active sector.
    const sector = await Secteur.findOne({
      isActive: true,
      "geometry.type": "Polygon",
    }).sort({
      code: 1,
    });

    if (!sector) {
      throw new Error(
        "No active sector found. Run the sector seed first.",
      );
    }

    const coordinates = getPolygonCenter(sector.geometry);

    // 2. Create or update the demo client.
    const client = await ensureDemoUser(DEMO_CLIENT);

    // 3. Create or update the demo technician.
    // The technician is placed at the same demo location.
    const technician = await ensureDemoUser(DEMO_TECHNICIAN, {
      availability: true,
      location: {
        type: "Point",
        coordinates,
      },
      positionUpdatedAt: new Date(),
    });

    // 4. Create or update the demo site.
    let site = await Site.findOne({
      name: SITE_NAME,
      client: client._id,
    });

    if (!site) {
      site = await Site.create({
        name: SITE_NAME,
        address: `Demo address - ${sector.name}`,
        location: {
          type: "Point",
          coordinates,
        },
        client: client._id,
        secteur: sector._id,
      });
    } else {
      site.address = `Demo address - ${sector.name}`;
      site.location = {
        type: "Point",
        coordinates,
      };
      site.secteur = sector._id;
      await site.save();
    }

    // 5. Create the intervention only if it does not already exist.
    let intervention = await Intervention.findOne({
      title: INTERVENTION_TITLE,
      client: client._id,
      site: site._id,
    });

    let interventionCreated = false;

    if (!intervention) {
      intervention = await Intervention.create({
        title: INTERVENTION_TITLE,
        description:
          "Demo intervention for testing the complete technician workflow.",
        status: "a_prendre_en_charge",
        site: site._id,
        client: client._id,
        technician: null,
        location: {
          type: "Point",
          coordinates,
        },
        history: [
          {
            status: "a_prendre_en_charge",
            changedBy: client._id,
            changedAt: new Date(),
          },
        ],
      });

      interventionCreated = true;
    }

    console.log("\nDemo seed completed successfully.");
    console.log("-----------------------------------");
    console.log("Sector:", sector.name, `(${sector.code})`);
    console.log("Client:", client.email);
    console.log("Technician:", technician.email);
    console.log("Site:", site.name);
    console.log("Intervention:", intervention.title);
    console.log("Intervention status:", intervention.status);
    console.log(
      "Intervention created:",
      interventionCreated ? "Yes" : "Already existed",
    );
    console.log("Coordinates [longitude, latitude]:", coordinates);
    console.log("-----------------------------------");
    console.log("Demo password:", DEMO_PASSWORD);

    if (technician.activeIntervention) {
      console.log(
        "WARNING: Demo technician already has an activeIntervention:",
        technician.activeIntervention.toString(),
      );
    }
  } catch (error) {
    console.error("\nDemo seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDemo();
