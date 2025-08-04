const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { encrypt, decrypt } = require("../utils/encryptor");
const Client = require("../models/Client");
const Token = require("../models/Token");

const crypto = require("crypto");
// const { generateSecureToken } = require("../utils/generateSecureToken");
const {
  generateSecureToken,
  verifyToken,
} = require("../utils/generateSecureToken");

exports.register = async (req, res) => {
  try {
    // const contentType = req.headers["content-type"];
    // console.log("Content-Type:", contentType);
    // const headers = req.headers;
    // console.log("Request headers:", headers);
    const decryptedData = decrypt(req.headers, req.body.data);
    console.log("Decrypted data:", decryptedData);

    const { companyname, firstname, lastname, email, password, mobile } =
      JSON.parse(decryptedData);

    console.log(companyname, firstname, lastname, email, password, mobile);
    // Validate required fields
    if (
      !email ||
      !password ||
      !firstname ||
      !lastname ||
      !companyname ||
      !mobile
    ) {
      return res
        .status(400)
        .json({ error: "Missing required fields in decrypted data." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      companyname,
      firstname,
      lastname,
      email,
      password: hashedPassword,
      mobile,
    });

    await user.save();
    return res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "Email already exists." });
    }

    console.error("Registration error:", err);
    return res.status(500).json({ error: "Registration failed." });
  }
};

exports.login = async (req, res) => {
  try {
    const contentType = req.headers["content-type"];
    console.log("Content-Type:", contentType);
    const headers = req.headers;
    console.log("Request headers:", headers);

    const decryptedData = decrypt(req.headers, req.body.data);
    console.log("Decrypted data:", decryptedData);

    const { email, password } = JSON.parse(decryptedData);
    // console.log("req : ", req.body.data);
    // const { email, password } = decrypt(req.headers, req.body.data);
    console.log(email, password);
    const user = await User.findOne({ email });

    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "90d",
    });

    res.json({ token, message: "Login successful" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePassword = async (req, res) => {
  const contentType = req.headers["content-type"];
  console.log("Content-Type:", contentType);
  const headers = req.headers;
  console.log("Request headers:", headers);

  const decryptedData = decrypt(req.headers, req.body.data);
  console.log("Decrypted data:", decryptedData);
  try {
    console.log("sadasdasd ", req.body);
    const userId = req.user.id; // From JWT middleware
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword)
      return res
        .status(400)
        .json({ error: "Both old and new passwords are required." });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch)
      return res.status(401).json({ error: "Old password is incorrect" });

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedNewPassword;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.issueToken = async (req, res) => {
  const { grant_type, client_id, client_secret } = req.body;
  // console.log(req.body);
  const client = await Client.findOne({ clientId: client_id });

  if (!client || client.clientSecret !== client_secret) {
    return res.status(401).json({ error: "Invalid client credentials" });
  }

  if (grant_type === "client_credentials") {
    // const accessTokenDetails = generateSecureToken(client);
    const { token, expiresIn } = generateSecureToken(client);
    const accessToken = token;
    const expiresAt = expiresIn;

    await new Token({
      accessToken: accessToken,
      clientId: client.clientId,
      userId: null,
      expiresAt: expiresAt,
    }).save();

    return res.json({
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: expiresAt,
    });
  }

  res.status(400).json({ error: "Unsupported grant type" });
};

exports.testEncryption = (req, res) => {
  console.log(req.body);
  const { data } = req.body;

  if (!data) {
    return res.status(400).json({ error: "Missing 'data' in request body" });
  }

  // Convert object to string if necessary
  const inputString = typeof data === "object" ? JSON.stringify(data) : data;

  const encrypted = encrypt(req.headers, inputString);
  const decrypted = decrypt(req.headers, encrypted);

  // Try to parse decrypted back to object if possible
  let parsedDecrypted;
  try {
    parsedDecrypted = JSON.parse(decrypted);
  } catch (err) {
    parsedDecrypted = decrypted; // fallback if it's a plain string
  }

  res.json({
    original: data,
    encrypted,
    decrypted: parsedDecrypted,
  });
};

exports.getSecureData = (req, res) => {
  const data = { secret: "This is sensitive", time: new Date() };
  const encryptedData = encrypt(req.headers, JSON.stringify(data));
  res.json({ encrypted: encryptedData });
};
