const express = require("express");

const router = express.Router();

const {
    createLead,
    getAllLeads,
    getSingleLead,
    updateLead,
    deleteLead,
    searchLeads,
    filterLeadsByStatus,
    getLeadsWithPagination
} = require("../controllers/leadController");

const { protect } = require("../middleware/authMiddleware");

// All routes are protected
router.use(protect);




// Create Lead
router.post("/", createLead);


// Display All Leads
router.get("/", getAllLeads);


// Single Lead
router.get("/:id", getSingleLead);



// Update Lead
router.put("/:id", updateLead);

// Delete Lead
router.delete("/:id", deleteLead);





// Search Lead
router.get("/search", searchLeads);

// Filter by Status
router.get("/status/:status", filterLeadsByStatus);

// Pagination
router.get("/paginated", getLeadsWithPagination);






module.exports = router;