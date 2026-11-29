const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const mongoose = require("mongoose");
const Club = require("./models/Club");

async function seedClubs() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected!");

    const existingClub = await Club.findOne({
      name: "Tech Innovators Club"
    });

    if (!existingClub || !existingClub.clubHead) {
      throw new Error("Tech Innovators Club or its Club Head not found.");
    }

    const clubs = [
      {
        name: "Code Crafters Club",
        category: "Technology",
        description: "A community for coding, web development, DSA and programming enthusiasts."
      },
      {
        name: "Lens & Light Club",
        category: "Photography",
        description: "Explore photography, videography and creative visual arts."
      },
      {
        name: "Vibe Society",
        category: "Cultural",
        description: "A vibrant community for dance, music, drama and cultural activities."
      }
    ];

    for (const club of clubs) {
      const exists = await Club.findOne({ name: club.name });

      if (!exists) {
        await Club.create({
          ...club,
          clubHead: existingClub.clubHead,
          isActive: true
        });
        console.log("Added:", club.name);
      } else {
        console.log("Already exists:", club.name);
      }
    }

    await mongoose.disconnect();
    console.log("All clubs processed successfully!");
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seedClubs();