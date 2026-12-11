
import dotenv from "dotenv";
import connectDB from "../config/database.js";
import User from "../models/User.js";

dotenv.config();

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    await User.deleteMany({
      email: {
        $in: [
          "client1@test.com",
          "client2@test.com",
          "technicien1@test.com",
          "technicien2@test.com",
        ],
      },
    });

    // Create test users
    await User.create([
      {
        name: "Client One",
        email: "client1@test.com",
        password: "12345678",
        role: "client",
      },
      {
        name: "Client Two",
        email: "client2@test.com",
        password: "12345678",
        role: "client",
      },
      {
        name: "Technicien One",
        email: "technicien1@test.com",
        password: "12345678",
        role: "technicien",
      },
      {
        name: "Technicien Two",
        email: "technicien2@test.com",
        password: "12345678",
        role: "technicien",
      },
    ]);

    console.log("4 test users created successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seedUsers();
