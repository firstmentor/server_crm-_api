const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        lowercase: true,
        trim: true,
        default: ""
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    course: {
        type: String,
        required: true
    },

    source: {
        type: String,
        enum: [
            "Website",
            "Instagram",
            "Facebook",
            "Referral",
            "Walk-in",
            "College Workshop",
            "Other"
        ],
        default: "Other"
    },

    status: {
        type: String,
        enum: [
            "New",
            "Contacted",
            "Interested",
            "Converted",
            "Lost"
        ],
        default: "New"
    },

    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },

    city: {
        type: String,
        default: ""
    },

    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    notes: {
        type: String,
        default: ""
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Lead", leadSchema);



// ObjectId: MongoDB document ki unique ID.
// ref: "User": User collection ke saath relation.
// createdBy: Kis user ne lead create ki.
// assignedTo: Kis employee ko lead assign hui.
// timestamps: Automatically date maintain hogi.