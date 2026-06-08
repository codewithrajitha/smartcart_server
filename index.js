const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoute");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/oderRoutes");
const chatBotRoutes = require("./routes/chatBotRoutes");
const skinScanningRoutes = require("./routes/skinscanningRoutes");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRoutes);
app.use("/productRoutes", productRoutes);
app.use("/cartRoutes", cartRoutes);
app.use("/orderRoutes", orderRoutes);
app.use("/chat", chatBotRoutes);
app.use("/uploads" , express.static("uploads"));
app.use("/skin", skinScanningRoutes);



app.get("/", (req, res) => {
    res.send("MERN Backend Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});