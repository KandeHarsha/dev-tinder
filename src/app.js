const express = require('express');
const app = express();

app.get("/user", (req, res) => {
  res.send({ name: "John Doe", age: 30 });
});

app.post("/user", (req, res) => {
  // Handle user creation logic here
  res.send({ message: "User created successfully" });
});

app.delete("/user", (req, res) => {
  // Handle user deletion logic here
  res.send({ message: "User deleted successfully" });
});

// .use handeles all the HTTP methods. It will respond to GET, POST, PUT, DELETE, etc.
app.use("/ping", (req, res, next) => {
  console.log("Ping route accessed");
  next();
}, (req, res) => {
  console.log("Second route handler");
  res.send('pong');
});

const PORT = process.env.PORT || 7777;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});