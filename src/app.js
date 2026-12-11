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

app.get('/user', async (req, res) => {
    try {
        const users = await User.find({email: req.body.email});
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/feed', async (req, res) => {
    try {
        const users = await User.find();
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/user', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.body.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.patch('/user/:userId', async (req, res) => {
    try {
        const ALLOWED_FIELDS = ['firstName', 'lastName', 'password', 'age', 'gender', 'photoUrl', 'bio', 'interests'];
        const isAllowed = Object.keys(req.body).every(field => ALLOWED_FIELDS.includes(field));
        if (!isAllowed) {
            return res.status(400).json({ error: 'Invalid fields in request body' });
        }
        const user = await User.findByIdAndUpdate(req.params.userId, req.body, { runValidators: true });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ message: 'User Updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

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
