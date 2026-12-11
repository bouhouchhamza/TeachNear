import dotenv from "dotenv";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import connectDB from "../config/database.js";
import Secteur from "../models/Secteur.js";

dotenv.config();

const seedSectors = async () => {
  try {
    await connectDB();
    const fileContent = await readFile(
      new URL("./data/nador-sectors.geojson", import.meta.url),
      "utf-8",
    );

    const geojson = JSON.parse(fileContent);

    console.log("Features found:", geojson.features.length);

    for (const feature of geojson.features) {
      const properties = feature.properties;
      await Secteur.updateOne(
        { code: properties.code },
        {
          $set: {
            code: properties.code,
            name: properties.name_fr,
            name_ar: properties.name_ar,
            category: properties.category,
            geometry: feature.geometry,
          },
          $setOnInsert: {
            isActive: true,
          },
        },
        {
          upsert: true,
          runValidators: true,
        },
      );
    }
    const sectorCodes = geojson.features.map(
      (feature) => feature.properties.code,
    );
    const result = await Secteur.countDocuments({
      code: { $in: sectorCodes },
    });
    console.log("GeoJSON sectors in database:", result);
  } catch (error) {
    console.error("Sector seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedSectors();
