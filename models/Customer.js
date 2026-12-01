const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({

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

    company: {
        type: String,
        default: ""
    },

    address: {
        type: String,
        default: ""
    },

    city: {
        type: String,
        default: ""
    },

    customerType: {
        type: String,
        enum: ["Individual", "Company"],
        default: "Individual"
    },

    source: {
        type: String,
        default: "Other"
    },

    leadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lead",
        default: null
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Customer", customerSchema);


// leadId: Customer kis Lead se convert hua.
// createdBy: Customer record kis employee ne create kiya.
// assignedTo: Customer ko kaunsa employee handle karega.
// ref: MongoDB ki doosri collection ke saath relationship.