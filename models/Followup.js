const mongoose = require("mongoose");

const followUpSchema = new mongoose.Schema({

    leadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lead",
        default: null
    },

    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        default: null
    },

    followUpDate: {
        type: Date,
        required: true
    },

    followUpType: {
        type: String,
        enum: ["Call", "Email", "Meeting", "WhatsApp"],
        default: "Call"
    },

    status: {
        type: String,
        enum: ["Pending", "Completed", "Cancelled"],
        default: "Pending"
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

}, { timestamps: true });

module.exports = mongoose.model("FollowUp", followUpSchema);


// leadId: Follow-up kis Lead ke liye hai.
// customerId: Follow-up kis Customer ke liye hai.
// followUpDate: Call ya meeting kab karni hai. Ismein date aur time dono save honge.
// followUpType: Call, Email, Meeting ya WhatsApp.
// status: Pending, Completed ya Cancelled.
// createdBy: Kis Employee ne follow-up create kiya.
// Dono leadId aur customerId ek saath nahi dene hain. Sirf ek dena hai.