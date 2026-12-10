const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require('cookie-parser')

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const leadRoutes = require("./routes/leadRoutes");
const customerRoutes = require("./routes/customerRoutes");
const followUpRoutes = require("./routes/followUpRoutes");

dotenv.config();

const app = express();


app.use(cookieParser())

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

connectDB();

app.get("/", (req, res) => {
    res.send("PNINFOSYS CRM API Running");
});

// Authentication Routes localhost:5000/api/auth/register
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/followups", followUpRoutes);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

