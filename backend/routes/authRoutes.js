const express = require("express");
const router = express.Router();
const { signup, login, googleLogin, getProfile, updateProfile, changePassword } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleLogin);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, upload.single("avatar"), updateProfile);
router.put("/change-password", protect, changePassword);

module.exports = router;