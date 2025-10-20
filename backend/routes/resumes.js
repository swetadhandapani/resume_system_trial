const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getResume,
  updateResume,
  newResume,
  aiFixResume,
  uploadResume,
  atsScore,
} = require("../controllers/resumeController");

router.get("/", protect, getResume);
router.put("/", protect, updateResume);
router.post("/new", protect, newResume);
router.post("/ai-fix", protect, aiFixResume);
router.post("/upload", protect, upload.single("file"), uploadResume);
router.post("/ats-score", protect, atsScore);

module.exports = router;
