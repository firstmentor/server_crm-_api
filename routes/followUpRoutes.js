const express = require("express");
const router = express.Router();

const {
    createFollowUp,
    getAllFollowUps,
    getSingleFollowUp,
    updateFollowUp,
    deleteFollowUp,
    getTodayFollowUps,
    getUpcomingFollowUps,
    getPendingFollowUps
} = require("../controllers/followUpController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

// Specific routes first
router.get("/today", getTodayFollowUps);
router.get("/upcoming", getUpcomingFollowUps);
router.get("/pending", getPendingFollowUps);

// CRUD routes
router.post("/", createFollowUp);
router.get("/", getAllFollowUps);
router.get("/:id", getSingleFollowUp);
router.put("/:id", updateFollowUp);
router.delete("/:id", deleteFollowUp);

module.exports = router;