require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const querytest = require("./routes/querytest");
const client = require("./routes/client");
const cors = require("cors");
const connectDB = require("./config/db");
const logger = require("./middlewares/requestLogger");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(logger);

app.use("/client", client);
app.use("/api/auth", authRoutes);
app.use("/api", querytest);

const HTTP_PROTOCOL = process.env.HTTP_PROTOCOL || http;
const SERVER = process.env.SERVER || localhost;
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on ${HTTP_PROTOCOL}://${SERVER}:${PORT}`);
  });
});
