const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

const requiredCloudEnv = ["CLOUD_NAME", "CLOUD_API_KEY", "CLOUD_API_SECRET"];
for (const envVar of requiredCloudEnv) {
    if (!process.env[envVar]) {
        throw new Error(`Missing required Cloudinary env variable: ${envVar}`);
    }
}

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "Wanderlust_DEV",
        allowed_formats: ["jpeg", "png", "jpg"],
    }
});

module.exports = {
    cloudinary,
    storage,
}