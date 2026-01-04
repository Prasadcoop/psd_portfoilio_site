import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Project } from "../models/projectSchema.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

export const addNewProject = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Project Banner Image Required!", 404));
  }
  const { projectBanner } = req.files;
  const {
    title,
    description,
    gitRepoLink,
    projectLink,
    stack,
    technologies,
    deployed,
  } = req.body;
  if (
    !title ||
    !description ||
    !gitRepoLink ||
    !projectLink ||
    !stack ||
    !technologies ||
    !deployed
  ) {
    return next(new ErrorHandler("Please Provide All Details!", 400));
  }
  // If Cloudinary is configured, upload there. Otherwise, save locally to backend/public/projects
  let cloudinaryResponse;
  const cloudinaryConfigured =
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    !process.env.CLOUDINARY_API_KEY.startsWith("your_");

  if (cloudinaryConfigured) {
    cloudinaryResponse = await cloudinary.uploader.upload(
      projectBanner.tempFilePath,
      { folder: "PORTFOLIO PROJECT IMAGES" }
    );
    if (!cloudinaryResponse || cloudinaryResponse.error) {
      console.error("Cloudinary Error:", cloudinaryResponse.error || "Unknown Cloudinary error");
      return next(new ErrorHandler("Failed to upload project banner to Cloudinary", 500));
    }
  } else {
    const projectsDir = path.join(process.cwd(), "public", "projects");
    if (!fs.existsSync(projectsDir)) fs.mkdirSync(projectsDir, { recursive: true });
    const originalName = projectBanner.name || `project-${Date.now()}.png`;
    const filename = `${Date.now()}-${originalName}`.replace(/\s+/g, "_");
    const destPath = path.join(projectsDir, filename);
    try {
      fs.renameSync(projectBanner.tempFilePath, destPath);
    } catch (err) {
      console.error("Local project banner save error:", err.message);
      return next(new ErrorHandler("Failed to save project banner locally", 500));
    }
    cloudinaryResponse = {
      public_id: `local_${filename}`,
      secure_url: `http://localhost:${process.env.PORT || 4000}/projects/${filename}`,
    };
  }
  const project = await Project.create({
    title,
    description,
    gitRepoLink,
    projectLink,
    stack,
    technologies,
    deployed,
    projectBanner: {
      public_id: cloudinaryResponse.public_id, // Set your cloudinary public_id here
      url: cloudinaryResponse.secure_url, // Set your cloudinary secure_url here
    },
  });
  res.status(201).json({
    success: true,
    message: "New Project Added!",
    project,
  });
});

export const updateProject = catchAsyncErrors(async (req, res, next) => {
  const newProjectData = {
    title: req.body.title,
    description: req.body.description,
    stack: req.body.stack,
    technologies: req.body.technologies,
    deployed: req.body.deployed,
    projectLink: req.body.projectLink,
    gitRepoLink: req.body.gitRepoLink,
  };
  if (req.files && req.files.projectBanner) {
    const projectBanner = req.files.projectBanner;
    const project = await Project.findById(req.params.id);
    const projectImageId = project.projectBanner.public_id;
    // remove old image (cloudinary or local)
    try {
      if (projectImageId && projectImageId.toString().startsWith("local_")) {
        const filename = projectImageId.toString().replace("local_", "");
        const filePath = path.join(process.cwd(), "public", "projects", filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } else {
        await cloudinary.uploader.destroy(projectImageId);
      }
    } catch (err) {
      console.error("Error deleting previous project image:", err.message);
    }

    const cloudinaryConfigured =
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_CLOUD_NAME &&
      !process.env.CLOUDINARY_API_KEY.startsWith("your_");

    if (cloudinaryConfigured) {
      const newProjectImage = await cloudinary.uploader.upload(
        projectBanner.tempFilePath,
        {
          folder: "PORTFOLIO PROJECT IMAGES",
        }
      );
      newProjectData.projectBanner = {
        public_id: newProjectImage.public_id,
        url: newProjectImage.secure_url,
      };
    } else {
      const projectsDir = path.join(process.cwd(), "public", "projects");
      if (!fs.existsSync(projectsDir)) fs.mkdirSync(projectsDir, { recursive: true });
      const originalName = projectBanner.name || `project-${Date.now()}.png`;
      const filename = `${Date.now()}-${originalName}`.replace(/\s+/g, "_");
      const destPath = path.join(projectsDir, filename);
      try {
        fs.renameSync(projectBanner.tempFilePath, destPath);
      } catch (err) {
        console.error("Local project banner save error:", err.message);
        return next(new ErrorHandler("Failed to save project banner locally", 500));
      }
      newProjectData.projectBanner = {
        public_id: `local_${filename}`,
        url: `http://localhost:${process.env.PORT || 4000}/projects/${filename}`,
      };
    }
  }
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    newProjectData,
    {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    }
  );
  res.status(200).json({
    success: true,
    message: "Project Updated!",
    project,
  });
});

export const deleteProject = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findById(id);
  if (!project) {
    return next(new ErrorHandler("Already Deleted!", 404));
  }
  const projectImageId = project.projectBanner.public_id;
  // If this was uploaded to Cloudinary, try to destroy there. If local, remove the file.
  try {
    if (projectImageId && projectImageId.toString().startsWith("local_")) {
      const filename = projectImageId.toString().replace("local_", "");
      const filePath = path.join(process.cwd(), "public", "projects", filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } else {
      await cloudinary.uploader.destroy(projectImageId);
    }
  } catch (err) {
    console.error("Error deleting project image:", err.message);
  }
  await project.deleteOne();
  res.status(200).json({
    success: true,
    message: "Project Deleted!",
  });
});

export const getAllProjects = catchAsyncErrors(async (req, res, next) => {
  const projects = await Project.find();
  res.status(200).json({
    success: true,
    projects,
  });
});

export const getSingleProject = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  try {
    const project = await Project.findById(id);
    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(400).json({
      error,
    });
  }
});
