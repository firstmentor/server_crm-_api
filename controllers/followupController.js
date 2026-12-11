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

        console.log('today',today)

        const startDate = new Date(`${today}T00:00:00+05:30`);
        //JavaScript isko UTC mein convert karta hai:
//         India UTC se 5 घंटे 30 मिनट आगे है.

// Isliye:
// Timezone	Date & Time
// India (IST)	11 Dec, 12:00 AM
// UTC	10 Dec, 6:30 PM
//         console.log('startDate',startDate)
// Aapne 11 December IST diya hai aur JavaScript usko UTC mein convert karke dikha raha hai.

        const endDate = new Date(
            startDate.getTime() + 24 * 60 * 60 * 1000
        );
         console.log('endDate',endDate)

        const followUps = await FollowUp.find({

            followUpDate: {
                $gte: startDate, //Matlab Follow-Up ki date startDate ke equal ya uske baad honi chahiye.
                $lt: endDate
            }
            // Sirf aaj ke din ke Follow-Ups database se nikalo, kal aur pichhle din ke nahi.

        })
       
        .populate("leadId", "name phone course")
        .populate("customerId", "name phone")
        .sort({ followUpDate: 1 });
        //  console.log(followUpDate)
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


// const today = new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata"
// }).format(new Date());

// - new Date() current date aur time deta hai.
// - Intl.DateTimeFormat() date ko required format mein convert karta hai.
// - en-CA format mein date YYYY-MM-DD hoti hai.
// - Asia/Kolkata Indian timezone set karta hai.
// today = "2026-12-11";
// Timezone kyu use kiya?

// Maan lijiye server USA mein hai aur employee India mein kaam kar raha hai.

// Server ki date aur India ki date alag ho sakti hai. Isliye humne Indian timezone fix kiya.
// --------------
// ---------------------Aaj ka starting time
// const startDate = new Date(`${today}T00:00:00+05:30`);
// Yahan hum aaj ki date ka starting time bana rahe hain.
// 2026-12-11T00:00:00+05:30
// Matlab 11 December ko raat 12:00 AM se.

// +05:30 India ka UTC timezone offset hai.

// // ----------------------Aaj ka ending time-----
// const endDate = new Date(
//     startDate.getTime() + 24 * 60 * 60 * 1000
// );
// startDate.getTime()  Ye date ko milliseconds mein convert karta hai.
// 24 * 60 * 60 * 1000
// Value	Meaning
// 24	Hours
// 60	Minutes
// 60	Seconds
// 1000	Milliseconds
// Matlab 24 hours ke milliseconds.
// Isliye agar:
// startDate = 11 December, 12:00 AM
// To:
// endDate = 12 December, 12:00 AM

// Ab hamare paas aaj ka complete time range hai.

// Date range example
// 11 December 2026
// (Start)

// 12:00 AM

// (End (exclusive))

// 12:00 AM next day

// Is poore din ke Follow-Ups database se fetch honge.


// ---------------MongoDB se Follow-Ups fetch karna------------------
// const followUps = await FollowUp.find({

//     followUpDate: {
//         $gte: startDate,
//         $lt: endDate
//     }

// })

// FollowUp.find() database mein matching records search karta hai.

// Yahan hum followUpDate field par condition laga rahe hain.

// Do MongoDB operators samajhiye:
// Operator	Meaning
// $gte	Greater Than or Equal To (>=)


// | $lt | Less Than (= startDate

// Aur

// ```javascript
// followUpDate < endDate

// Dono conditions true honi chahiye.

// Example:

// Agar aaj 11 December hai:
// - 11 December, 9:00 AM → Include
// - 11 December, 2:00 PM → Include
// - 11 December, 8:00 PM → Include
// - 12 December, 12:00 AM → Exclude
// Question: $lt kyu use kiya, $lte kyu nahi?

// Kyunki humein next day ke 12 AM ko include nahi karna hai.


// today 2026-12-11
// startDate 2026-12-10T18:30:00.000Z
// endDate 2026-12-11T18:30:00.000Z
// Confusion sirf UTC aur Indian Timezone (IST) ko lekar hai.

// Aapko samajhna hai ki JavaScript Date internally date ko UTC mein represent karta hai.
// Yahan Z ka matlab UTC timezone hai.

// India UTC se 5 hours 30 minutes aage hai.

// Actually MongoDB mein ye range search karega:
// - UTC: 10 December 18:30 se
// - UTC: 11 December 18:30 tak (exclusive)
// Yaani India mein 11 December ka poora din.

// Ek important concept students ko batana:

// new Date() internally UTC timestamp represent karta hai, jabki toString() aur toLocaleString() local timezone mein date display kar sakte hain.

// Isliye 2026-12-10T18:30:00.000Z dekhkar ye mat samajhna ki 10 December ka Follow-Up hai. India mein ye 11 December, raat 12 baje hai.

