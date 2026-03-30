const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

// serve static files
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

// SAFE upload config
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "application/pdf"];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG, PDF allowed"));
        }
    }
});

// routes
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "ind.html"));
});

app.post("/upload", upload.single("file"), (req, res) => {
    res.send("File uploaded successfully!");
});

// view uploaded files
app.get("/files", (req, res) => {
    const files = fs.readdirSync("uploads");
    res.json(files);
});

// port for deployment
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});