const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;
const cors = require("cors");
app.use(cors());

app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.json());

const USERS_FILE = path.join(__dirname, "data/users.json");

if(!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, "[]");

// Register
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ error: "Missing fields" });

  let users = JSON.parse(fs.readFileSync(USERS_FILE));
  if(users.find(u => u.email === email)) return res.status(400).json({ error: "Email exists" });

  const hash = await bcrypt.hash(password, 10);
  users.push({ email, password: hash });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  res.json({ success: true });
});

// Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync(USERS_FILE));
  const user = users.find(u => u.email === email);
  if(!user) return res.status(400).json({ error: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if(!match) return res.status(400).json({ error: "Wrong password" });

  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
