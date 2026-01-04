import mongoose from "mongoose";

const heroSchema = new mongoose.Schema({
  onlineStatus: {
    type: String,
    default: "Online",
  },
  greeting: {
    type: String,
    default: "Hey, I'm",
  },
  name: {
    type: String,
    required: true,
  },
  roles: {
    type: [String],
    default: ["FULLSTACK DEVELOPER", "FREELANCER"],
  },
  githubURL: {
    type: String,
    default: "",
  },
  resume: {
    public_id: { type: String, default: "" },
    url: { type: String, default: "" },
  },
  social: {
    instagramURL: { type: String, default: "" },
    facebookURL: { type: String, default: "" },
    linkedInURL: { type: String, default: "" },
    twitterURL: { type: String, default: "" },
    youtubeURL: { type: String, default: "" },
  },
  shortText: { type: String, default: "" },
});

export const Hero = mongoose.model("Hero", heroSchema);
