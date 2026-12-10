const express = require('express');
require('dotenv').config();
const connectDB = require('./config/database');
const User = require('./models/user');

const app = express();
const PORT = process.env.PORT || 7777;

app.use(express.json());

app.post('/register', async(req, res) => {
    const { firstName, lastName, email, password, age, gender } = req.body;
    try {
        const newUser = new User({ firstName, lastName, email, password, age, gender });
        await newUser.save();
        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

connectDB()
  .then(() => {
    console.log('MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  });
