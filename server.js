const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt=require("jsonwebtoken");
const PORT = 5000;
const app = express();
app.use(cors());
app.use(express.json());
const db = mysql.createConnection({
host: "localhost",
user: "root",
password: "",
database: "Rugoma_Tech_Ltd"
});
db.connect((err) => {
if (err) {
console.log(err);
} else {
console.log("Database Connected");
}
});
app.post("/register", async (req, res) => {
const { username, password } = req.body;
if (!username || !password) {
return res.json({ message: "All fields required" });
}
db.query(
"SELECT * FROM inventorymanager WHERE username=?",
[username],
async (err, result) => {
if (result.length > 0) {
return res.json({ message: "User already exists" });
}
const hashedPassword = await bcrypt.hash(password, 10);
db.query(
"INSERT INTO inventorymanager(username,password) VALUES(?,?)",
[username, hashedPassword],
(err2) => {
if (err2) {
console.log(err2);
return res.json(err2);
}

res.json({ message: "User registered successfully" });

}
);

}
);

});

app.post("/login", (req, res) => {
const { username, password } = req.body;
if (!username || !password) {
return res.json({ message: "All fields required" });
}
db.query(
"SELECT * FROM inventorymanager WHERE username=?",
[username],
async (err, result) => {
if (err) return res.json(err);
if (result.length === 0) {
return res.json({ message: "User not found" });
}
const match = await bcrypt.compare(
password,
result[0].password
);
if (!match) {
return res.json({ message: "Wrong password" });
}
const token = jwt.sign(
{
id: result[0].inventorymanagerId
},
"secretkey"
);
res.json({
message: "Login Success",
token
});
}
);
});
app.get("/products", (req, res) => {
db.query("SELECT * FROM products", (err, data) => {
if (err) return res.json(err);
res.json(data);
});
});
app.post("/products", (req, res) => {
const { productName, quantity } = req.body;
db.query(
"INSERT INTO products(productName, quantity) VALUES(?,?)",
[productName, quantity],
(err) => {
if (err) {
console.log(err);
return res.json(err);
}
res.json({ message: "Product added successfully" });
}
);
});
app.listen(PORT, () => {
console.log(`Server Running on port ${PORT}`);
});