const express = require('express');

const { adminAuth, userAuth } = require('./middleware/auth');
const app = express();

app.use("/admin", adminAuth);

app.get("/admin/getAllUsers", (req, res) => {
  // Handle logic to get all users here
  res.send({ message: "All users retrieved successfully" });
});

app.use("/user/login", (req, res) => {
  // Handle user login logic here
  res.send({ message: "User logged in successfully" });
});

app.use("/user", userAuth);

app.get("/user/getProfile", (req, res) => {
  // Handle logic to get user profile here
  res.send({ message: "User profile retrieved successfully" });
});

// .use handeles all the HTTP methods. It will respond to GET, POST, PUT, DELETE, etc.
app.use("/ping", (req, res, next) => {
  console.log("Ping route accessed");
  next();
}, (req, res) => {
  console.log("Second route handler");
  res.send('pong');
});
// app.use("/route", requestHandler1, requestHandler2, [requestHandler3, requestHandler4], requestHandler5) -> signature for using multiple request handlers for a single route

const PORT = process.env.PORT || 7777;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});