const FollowUp = require("../models/Followup");
const Lead = require("../models/Lead");
const Customer = require("../models/Customer");
const mongoose = require("mongoose");

// 1. CREATE FOLLOW-UP
const createFollowUp = async (req, res) => {
  try {
    const { leadId, customerId, followUpDate, followUpType, notes } = req.body;

    // Lead ya Customer mein se ek required hai
    if ((!leadId && !customerId) || (leadId && customerId)) {
      return res.status(400).json({
        success: false,
        message: "Provide either Lead ID or Customer ID",
      });
    }

    if (!followUpDate || isNaN(Date.parse(followUpDate))) {
      return res.status(400).json({
        success: false,
        message: "Valid follow-up date and time required",
      });
    }

    // Check Lead exists
    if (leadId) {
      if (!mongoose.Types.ObjectId.isValid(leadId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Lead ID",
        });
      }

      const lead = await Lead.findById(leadId);

      if (!lead) {
        return res.status(404).json({
          success: false,
          message: "Lead not found",
        });
      }
    }

    // Check Customer exists
    if (customerId) {
      if (!mongoose.Types.ObjectId.isValid(customerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Customer ID",
        });
      }

      const customer = await Customer.findById(customerId);

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }
    }

    const followUp = await FollowUp.create({
      leadId: leadId || null,
      customerId: customerId || null,
      followUpDate,
      followUpType,
      notes,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Follow-up created successfully",
      followUp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. GET ALL FOLLOW-UPS
const getAllFollowUps = async (req, res) => {
  try {
    const followUps = await FollowUp.find()
      .populate("leadId", "name phone course")
      .populate("customerId", "name phone company")
      .populate("createdBy", "name email")
      .sort({ followUpDate: 1 });

    res.status(200).json({
      success: true,
      total: followUps.length,
      followUps,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. GET SINGLE FOLLOW-UP
const getSingleFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Follow-up ID",
      });
    }

    const followUp = await FollowUp.findById(id)
      .populate("leadId", "name phone course")
      .populate("customerId", "name phone company")
      .populate("createdBy", "name email");

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found",
      });
    }

    res.status(200).json({
      success: true,
      followUp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. UPDATE FOLLOW-UP
const updateFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Follow-up ID",
      });
    }

    const allowedFields = ["followUpDate", "followUpType", "status", "notes"];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.followUpDate && isNaN(Date.parse(updateData.followUpDate))) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up date",
      });
    }

    const followUp = await FollowUp.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Follow-up updated successfully",
      followUp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. DELETE FOLLOW-UP
const deleteFollowUp = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Follow-up ID",
      });
    }

    const followUp = await FollowUp.findByIdAndDelete(id);

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Follow-up deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. TODAY'S FOLLOW-UPS (INDIA TIME)

const getTodayFollowUps = async (req, res) => {
    try {

        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata"
        }).format(new Date());

        const startDate = new Date(`${today}T00:00:00+05:30`);

        const endDate = new Date(
            startDate.getTime() + 24 * 60 * 60 * 1000
        );

        const followUps = await FollowUp.find({

            followUpDate: {
                $gte: startDate,
                $lt: endDate
            }

        })
        .populate("leadId", "name phone course")
        .populate("customerId", "name phone")
        .sort({ followUpDate: 1 });

        res.status(200).json({
            success: true,
            total: followUps.length,
            followUps
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 7. UPCOMING FOLLOW-UPS
const getUpcomingFollowUps = async (req, res) => {
  try {
    const followUps = await FollowUp.find({
      followUpDate: { $gt: new Date() },
      status: "Pending",
    })
      .populate("leadId", "name phone course")
      .populate("customerId", "name phone")
      .sort({ followUpDate: 1 });

    res.status(200).json({
      success: true,
      total: followUps.length,
      followUps,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 8. PENDING FOLLOW-UPS
const getPendingFollowUps = async (req, res) => {
  try {
    const followUps = await FollowUp.find({
      status: "Pending",
    })
      .populate("leadId", "name phone course")
      .populate("customerId", "name phone")
      .sort({ followUpDate: 1 });

    res.status(200).json({
      success: true,
      total: followUps.length,
      followUps,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createFollowUp,
  getAllFollowUps,
  getSingleFollowUp,
  updateFollowUp,
  deleteFollowUp,
  getTodayFollowUps,
  getUpcomingFollowUps,
  getPendingFollowUps,
};
