import mongoose from "mongoose";

const secteurSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name_ar: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
    },
    geometry: {
      type: {
        type: String,
        enum: ["Polygon"],
        required: true,
      },
      coordinates: {
        type: [[[Number]]],
        required: true,
      },
    },
  },
  { timestamps: true },
);
secteurSchema.index({ geometry: "2dsphere" });
const Secteur = mongoose.model("Secteur", secteurSchema);

export default Secteur;
