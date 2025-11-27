import { supportedMimes } from "../config/filesystem.js";
import fs from "fs";
import { generateRandomNum } from "./helper.js";
import { UploadedFile } from "express-fileupload";
// image validator
export const imageValidator = (size: number, mime: string) => {
  if (bytesToMb(size) > 2) {
    return "Image size must be less than 2 MB";
  } else if (!supportedMimes.includes(mime)) {
    return "Image must be type of png,jpg,jpeg,svg,webp,gif..";
  }
  return null;
};

// bytes to mb
export const bytesToMb = (bytes: number) => {
  return bytes / (1024 * 1024);
};

// remove image
export const removeImage = (imageName: string) => {
  const path = process.cwd() + "/public/images/" + imageName;
  if (fs.existsSync(path)) {
    fs.unlinkSync(path);
  }
};

// upload image
export const uploadImage = (image: UploadedFile) => {
  const imgExt = image?.name.split(".");
  const imageName = generateRandomNum() + "." + imgExt[imgExt.length - 1];
  const uploadPath = process.cwd() + "/public/images/" + imageName;
  image.mv(uploadPath, (err) => {
    if (err) throw err;
  });

  return imageName;
};
