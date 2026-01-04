import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Skill } from "../models/skillSchema.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

export const addNewSkill = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Image For Skill Required!", 404));
  }
  const { svg } = req.files;
  const { title, proficiency } = req.body;
  if (!title || !proficiency) {
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }
  // If Cloudinary is configured, upload there. Otherwise, save locally to backend/public/skills
  let cloudinaryResponse;
  const cloudinaryConfigured =
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    !process.env.CLOUDINARY_API_KEY.startsWith("your_");

  if (cloudinaryConfigured) {
    cloudinaryResponse = await cloudinary.uploader.upload(svg.tempFilePath, {
      folder: "PORTFOLIO SKILL IMAGES",
    });
    if (!cloudinaryResponse || cloudinaryResponse.error) {
      console.error("Cloudinary Error:", cloudinaryResponse.error || "Unknown Cloudinary error");
      return next(new ErrorHandler("Failed to upload avatar to Cloudinary", 500));
    }
  } else {
    // Ensure public/skills exists
    const skillsDir = path.join(process.cwd(), "public", "skills");
    if (!fs.existsSync(skillsDir)) fs.mkdirSync(skillsDir, { recursive: true });
    const originalName = svg.name || `skill-${Date.now()}.png`;
    const filename = `${Date.now()}-${originalName}`.replace(/\s+/g, "_");
    const destPath = path.join(skillsDir, filename);
    try {
      fs.renameSync(svg.tempFilePath, destPath);
    } catch (err) {
      console.error("Local file save error:", err.message);
      return next(new ErrorHandler("Failed to save skill image locally", 500));
    }
    cloudinaryResponse = {
      public_id: `local_${filename}`,
      secure_url: `http://localhost:${process.env.PORT || 4000}/skills/${filename}`,
    };
  }
  const skill = await Skill.create({
    title,
    proficiency,
    svg: {
      public_id: cloudinaryResponse.public_id, // Set your cloudinary public_id here
      url: cloudinaryResponse.secure_url, // Set your cloudinary secure_url here
    },
  });
  res.status(201).json({
    success: true,
    message: "New Skill Added",
    skill,
  });
});
export const deleteSkill = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  let skill = await Skill.findById(id);
  if (!skill) {
    return next(new ErrorHandler("Already Deleted!", 404));
  }
  const skillSvgId = skill.svg.public_id;
  // If this was uploaded to Cloudinary, try to destroy there. If local, remove the file.
  try {
    if (skillSvgId && skillSvgId.toString().startsWith("local_")) {
      // local file saved under public/skills
      const filename = skillSvgId.toString().replace("local_", "");
      const filePath = path.join(process.cwd(), "public", "skills", filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } else {
      await cloudinary.uploader.destroy(skillSvgId);
    }
  } catch (err) {
    console.error("Error deleting skill image:", err.message);
  }
  await skill.deleteOne();
  res.status(200).json({
    success: true,
    message: "Skill Deleted!",
  });
});
export const updateSkill = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  let skill = await Skill.findById(id);
  if (!skill) {
    return next(new ErrorHandler("Skill not found!", 404));
  }
  const { proficiency } = req.body;
  skill = await Skill.findByIdAndUpdate(
    id,
    { proficiency },
    {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    }
  );
  res.status(200).json({
    success: true,
    message: "Skill Updated!",
    skill,
  });
});
export const getAllSkills = catchAsyncErrors(async (req, res, next) => {
  const skills = await Skill.find();
  res.status(200).json({
    success: true,
    skills,
  });
});
