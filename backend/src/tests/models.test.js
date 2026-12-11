import User from "../models/User.js";

const user = new User({
  name: "Hamza",
  email: "hamza@gmail.com",
  password: "123456",
  role: "client",
});
try {
  await user.validate();
  console.log("User is valid");
} catch (error) {
  console.log("Validation failed:");

  for (const field in error.errors) {
    console.log(field, ":", error.errors[field].message);
  }
}
