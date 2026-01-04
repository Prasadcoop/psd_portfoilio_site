import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { About } from "../models/aboutSchema.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

export const getAbout = catchAsyncErrors(async (req, res, next) => {
  let about = await About.findOne();
  if (!about) {
    // return empty object if not set
    return res.status(200).json({ success: true, about: null });
  }
  res.status(200).json({ success: true, about });
});

export const updateAbout = catchAsyncErrors(async (req, res, next) => {
  const { name, shortBio, longBio, resumeLink } = req.body;

  // handle optional profileImage upload
  let imageResponse = null;
  if (req.files && req.files.profileImage) {
    const file = req.files.profileImage;
    const cloudinaryConfigured =
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_CLOUD_NAME &&
      !process.env.CLOUDINARY_API_KEY.startsWith("your_");

    if (cloudinaryConfigured) {
      imageResponse = await cloudinary.uploader.upload(file.tempFilePath, {
        folder: "PORTFOLIO_PROFILE_IMAGES",
      });
      if (!imageResponse || imageResponse.error) {
        console.error("Cloudinary Error:", imageResponse.error || "Unknown Cloudinary error");
        return next(new ErrorHandler("Failed to upload profile image to Cloudinary", 500));
      }
    } else {
      const aboutDir = path.join(process.cwd(), "public", "about");
      if (!fs.existsSync(aboutDir)) fs.mkdirSync(aboutDir, { recursive: true });
      const originalName = file.name || `profile-${Date.now()}.png`;
      const filename = `${Date.now()}-${originalName}`.replace(/\s+/g, "_");
      const destPath = path.join(aboutDir, filename);
      try {
        fs.renameSync(file.tempFilePath, destPath);
      } catch (err) {
        console.error("Local profile image save error:", err.message);
        return next(new ErrorHandler("Failed to save profile image locally", 500));
      }
      imageResponse = {
        public_id: `local_${filename}`,
        secure_url: `http://localhost:${process.env.PORT || 4000}/about/${filename}`,
      };
    }
  }

  // upsert About document (there should be only one)
  let about = await About.findOne();
  const newData = {
    ...(name !== undefined && { name }),
    ...(shortBio !== undefined && { shortBio }),
    ...(longBio !== undefined && { longBio }),
    ...(resumeLink !== undefined && { resumeLink }),
  };
  if (imageResponse) {
    newData.profileImage = {
      public_id: imageResponse.public_id,
      url: imageResponse.secure_url,
    };
  }

  if (!about) {
    about = await About.create({
      name: newData.name || "",
      shortBio: newData.shortBio || "",
      longBio: newData.longBio || "",
      resumeLink: newData.resumeLink || "",
      profileImage: newData.profileImage || { public_id: "", url: "" },
    });
  } else {
    about = await About.findByIdAndUpdate(about._id, newData, {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    });
  }

  res.status(200).json({ success: true, message: "About updated", about });
});
