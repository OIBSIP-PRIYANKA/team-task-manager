const mongoose = require("mongoose");

const connectDB = async () => {
  console.log("Trying MongoDB connection...");

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log("MongoDB FAILED");
    console.error(error);
  }
};

module.exports = connectDB;