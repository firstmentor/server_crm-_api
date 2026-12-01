const Lead = require("../models/Lead");
const mongoose = require("mongoose");

// 1. CREATE LEAD
const createLead = async (req, res) => {
    try {

        const {
            name,
            email,
            phone,
            course,
            source,
            status,
            priority,
            city,
            assignedTo,
            notes
        } = req.body;

        if (!name || !phone || !course) {
            return res.status(400).json({
                success: false,
                message: "Name, phone and course are required"
            });
        }

        const lead = await Lead.create({
            name,
            email,
            phone,
            course,
            source,
            status,
            priority,
            city,
            assignedTo: assignedTo || null,
            notes,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Lead created successfully",
            lead
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// 2. DISPLAY ALL LEADS
const getAllLeads = async (req, res) => {
    try {

        const leads = await Lead.find()
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: leads.length,
            leads
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 3. SINGLE LEAD
const getSingleLead = async (req, res) => {
    try {

        const { id } = req.params; //get id

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }

        const lead = await Lead.findById(id)
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email");

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        res.status(200).json({
            success: true,
            lead
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// 4. UPDATE LEAD
const updateLead = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "phone",
            "course",
            "source",
            "status",
            "priority",
            "city",
            "assignedTo",
            "notes"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (updateData.assignedTo === "") {
            updateData.assignedTo = null;
        }

        if (
            updateData.assignedTo &&
            !mongoose.isValidObjectId(updateData.assignedTo)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid Employee ID"
            });
        }

        const lead = await Lead.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        )
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lead updated successfully",
            lead
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


// 5. DELETE LEAD
const deleteLead = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }

        const lead = await Lead.findByIdAndDelete(id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lead deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};




// 6. SEARCH LEADS
const searchLeads = async (req, res) => {
    try {

        const keyword = (req.query.keyword || "").trim();

        if (!keyword) {
            return res.status(400).json({
                success: false,
                message: "Please enter search keyword"
            });
        }

        const safeKeyword = keyword.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const leads = await Lead.find({
            $or: [
                { name: { $regex: safeKeyword, $options: "i" } },
                { email: { $regex: safeKeyword, $options: "i" } },
                { phone: { $regex: safeKeyword, $options: "i" } },
                { course: { $regex: safeKeyword, $options: "i" } }
            ]
        })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: leads.length,
            leads
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 7. FILTER LEADS BY STATUS
const filterLeadsByStatus = async (req, res) => {
    try {

        const { status } = req.params;

        const allowedStatus = [
            "New",
            "Contacted",
            "Interested",
            "Converted",
            "Lost"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid lead status"
            });
        }

        const leads = await Lead.find({ status })
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: leads.length,
            leads
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 8. PAGINATION
const getLeadsWithPagination = async (req, res) => {
    try {

        const page = Math.max(1, parseInt(req.query.page) || 1);

        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const [leads, total] = await Promise.all([
            Lead.find()
                .populate("assignedTo", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Lead.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            leads
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};


module.exports = {
    createLead,
    getAllLeads,
    getSingleLead,
    updateLead,
    deleteLead,
    searchLeads,
    filterLeadsByStatus,
    getLeadsWithPagination
};