require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dns = require("dns");
const User = require("./models/User");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const createClubHead = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = "head@clubconnect.com";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Club Head account already exists!");
      return;
    }

    const hashedPassword = await bcrypt.hash("Head@12345", 10);

    await User.create({
      name: "Club Head",
      email,
      password: hashedPassword,
      role: "clubHead",
      department: "CSE"
    });

    console.log("Club Head account created successfully!");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createClubHead();