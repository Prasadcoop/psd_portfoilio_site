import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  shortBio: {
    type: String,
    required: true,
  },
  longBio: {
    type: String,
    default: "",
  },
  resumeLink: {
    type: String,
    default: "",
  },
  profileImage: {
    public_id: {
      type: String,
      required: true,
      default: "",
    },
    url: {
      type: String,
      required: true,
      default: "",
    },
  },
});

export const About = mongoose.model("About", aboutSchema);
