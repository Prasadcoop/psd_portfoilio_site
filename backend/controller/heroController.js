import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { Hero } from "../models/heroSchema.js";

export const getHero = catchAsyncErrors(async (req, res, next) => {
  const hero = await Hero.findOne();
  return res.status(200).json({ success: true, hero });
});

export const updateHero = catchAsyncErrors(async (req, res, next) => {
  const {
    onlineStatus,
    greeting,
    name,
    roles,
    githubURL,
    instagramURL,
    facebookURL,
    linkedInURL,
    twitterURL,
    youtubeURL,
    shortText,
  } = req.body;

  let hero = await Hero.findOne();
  const newData = {
    ...(onlineStatus !== undefined && { onlineStatus }),
    ...(greeting !== undefined && { greeting }),
    ...(name !== undefined && { name }),
    ...(roles !== undefined && { roles: Array.isArray(roles) ? roles : roles.split(",").map((r) => r.trim()) }),
    ...(githubURL !== undefined && { githubURL }),
    ...(shortText !== undefined && { shortText }),
    social: {
      instagramURL: instagramURL || (hero && hero.social && hero.social.instagramURL) || "",
      facebookURL: facebookURL || (hero && hero.social && hero.social.facebookURL) || "",
      linkedInURL: linkedInURL || (hero && hero.social && hero.social.linkedInURL) || "",
      twitterURL: twitterURL || (hero && hero.social && hero.social.twitterURL) || "",
      youtubeURL: youtubeURL || (hero && hero.social && hero.social.youtubeURL) || "",
    },
  };

  // Handle resume upload if provided (file upload handled by express-fileupload)
  if (req.files && req.files.resume) {
    const file = req.files.resume;
    // Save locally under public/hero if Cloudinary not configured
    const fs = await import("fs");
    const path = await import("path");
    const projectsDir = path.join(process.cwd(), "public", "hero");
    if (!fs.existsSync(projectsDir)) fs.mkdirSync(projectsDir, { recursive: true });
    const originalName = file.name || `resume-${Date.now()}.pdf`;
    const filename = `${Date.now()}-${originalName}`.replace(/\s+/g, "_");
    const destPath = path.join(projectsDir, filename);
    try {
      fs.renameSync(file.tempFilePath, destPath);
      newData.resume = { public_id: `local_${filename}`, url: `http://localhost:${process.env.PORT || 4000}/hero/${filename}` };
    } catch (err) {
      console.error("Local resume save error:", err.message);
      return next(new ErrorHandler("Failed to save resume locally", 500));
    }
  }

  if (!hero) {
    hero = await Hero.create({ name: name || "", ...newData });
  } else {
    hero = await Hero.findByIdAndUpdate(hero._id, newData, { new: true, runValidators: true, useFindAndModify: false });
  }

  res.status(200).json({ success: true, message: "Hero updated", hero });
});
