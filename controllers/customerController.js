const Customer = require("../models/Customer");
const Lead = require("../models/Lead");
const mongoose = require("mongoose");

// 1. CREATE CUSTOMER
const createCustomer = async (req, res) => {
    try {

        const {
            name,
            email,
            phone,
            company,
            address,
            city,
            customerType,
            source,
            assignedTo
        } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name and phone are required"
            });
        }

        const customer = await Customer.create({
            name,
            email,
            phone,
            company,
            address,
            city,
            customerType,
            source,
            assignedTo: assignedTo || null,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Customer created successfully",
            customer
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 2. DISPLAY ALL CUSTOMERS
const getAllCustomers = async (req, res) => {
    try {

        const customers = await Customer.find()
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email")
            .populate("leadId", "name course status")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: customers.length,
            customers
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 3. SINGLE CUSTOMER
const getSingleCustomer = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Customer ID"
            });
        }

        const customer = await Customer.findById(id)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email")
            .populate("leadId", "name course status");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            customer
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 4. UPDATE CUSTOMER
const updateCustomer = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Customer ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "phone",
            "company",
            "address",
            "city",
            "customerType",
            "source",
            "assignedTo"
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

        const customer = await Customer.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        )
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            customer
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 5. DELETE CUSTOMER
const deleteCustomer = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Customer ID"
            });
        }

        const customer = await Customer.findByIdAndDelete(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Customer deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 6. SEARCH CUSTOMERS
const searchCustomers = async (req, res) => {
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

        const customers = await Customer.find({
            $or: [
                { name: { $regex: safeKeyword, $options: "i" } },
                { email: { $regex: safeKeyword, $options: "i" } },
                { phone: { $regex: safeKeyword, $options: "i" } },
                { company: { $regex: safeKeyword, $options: "i" } },
                { city: { $regex: safeKeyword, $options: "i" } }
            ]
        })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: customers.length,
            customers
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// 7. CONVERT LEAD INTO CUSTOMER
const convertLeadToCustomer = async (req, res) => {
    try {

        const { leadId } = req.params;

        if (!mongoose.isValidObjectId(leadId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Lead ID"
            });
        }

        // Find Lead
        const lead = await Lead.findById(leadId);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found"
            });
        }

        // Check Lead Status
        if (lead.status === "Converted") {
            return res.status(400).json({
                success: false,
                message: "Lead is already converted"
            });
        }

        // Check Existing Customer
        const existingCustomer = await Customer.findOne({
            leadId: lead._id
        });

        if (existingCustomer) {
            return res.status(409).json({
                success: false,
                message: "Customer already created from this lead"
            });
        }

        // Create Customer from Lead Data
        const customer = await Customer.create({

            name: lead.name,
            email: lead.email,
            phone: lead.phone,

            city: lead.city,
            source: lead.source,

            customerType: "Individual",

            leadId: lead._id,

            createdBy: req.user._id,

            assignedTo: lead.assignedTo || req.user._id

        });

        // Update Lead Status
        lead.status = "Converted";

        await lead.save();

        res.status(201).json({
            success: true,
            message: "Lead converted into customer successfully",
            customer
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// Employee Lead ID bhejega.
// MongoDB se Lead find hogi.
// Check hoga ki Lead pehle convert to nahi hui.
// Lead ki information se Customer create hoga.
// Customer mein original leadId save hoga.
// Lead ka status Converted ho jayega.

// ----------------------lead create--
// leads collection mein status Converted hoga.
// customers collection mein new customer create hoga.
// Customer ke leadId mein original Lead ID hogi.


module.exports = {
    createCustomer,
    getAllCustomers,
    getSingleCustomer,
    updateCustomer,
    deleteCustomer,
    searchCustomers,
    convertLeadToCustomer
};