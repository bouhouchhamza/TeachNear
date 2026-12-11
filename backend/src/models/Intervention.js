import mongoose from "mongoose";

export const location = new mongoose.Schema({
  type: {
    type: String,
    enum: ["Point"],
    required: true,
  },
  coordinates: {
    type: [Number],
    required: true,
    validate: {
      validator: (coordinates) =>
        coordinates.length === 2 &&
        coordinates[0] >= -180 &&
        coordinates[0] <= 180 &&
        coordinates[1] >= -90 &&
        coordinates[1] <= 90,
      message: "Invalid GeoJson coordinates",
    },
  },
});
const interventionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      default: "a_prendre_en_charge",
      required: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    location: { type: location },
    history: [
      {
        status: {
          type: String,
          enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
          required: true,
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
      },
    ],
    notes: [
      {
        content: {
          type: String,
          required: true,
          trim: true,
          minlength: 1,
          maxlength: 1000,
        },
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

interventionSchema.index({ location: "2dsphere" });

const Intervention = mongoose.model("Intervention", interventionSchema);
export default Intervention;
