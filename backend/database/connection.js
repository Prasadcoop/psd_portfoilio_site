import mongoose from "mongoose";

export const dbConnection = () => {
  mongoose
    .connect(process.env.MONGO_URI, {
      dbName: "MERN_STACK_PERSONAL_PORTFOLIO",
      maxPoolSize: 10,
    })
    .then(() => {
      console.log("Connected to MongoDB Atlas!");
    })
    .catch((err) => {
      console.error("Database Connection Error:", err.message);
    });
};
