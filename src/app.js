const express = require('express');
const app = express();

app.use("/test", (req, res) => {
  res.send('This is a test route');
});

app.use( (req, res) => {
  res.send('This is a ping route');
});

app.get('/', (req, res) => {
  res.send('Hello World!');
});

const PORT = process.env.PORT || 7777;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});