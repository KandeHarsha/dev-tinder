const express = require('express');
require('dotenv').config();
const connectDB = require('./config/database');
const User = require('./models/user');
const { signUpValidator } = require('./utils/validator');
const bcrypt = require('bcrypt');
var cookieParser = require('cookie-parser')
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 7777;

app.use(express.json());
app.use(cookieParser());

app.post('/register', async(req, res) => {
    const { firstName, lastName, email, password, age, gender, photoUrl, bio, interests } = req.body;
    try {
        // Validate the request body for required fields and strong password
        signUpValidator(req);

        // Encrypt the password before saving the user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create a new user instance with the validated data
        const newUser = new User({ firstName, lastName, email, password: hashedPassword, age, gender, photoUrl, bio, interests });
        await newUser.save();
        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).send("ERROR" +  error.message );
    }
})

app.post('/login', async(req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        // create a jwt token with user id
        var token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

        // Set the JWT token as an HTTP-only cookie
        res.cookie('token', token, { httpOnly: true });

        res.status(200).json({ message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/user', async (req, res) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            throw new Error('Unauthorized');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(user);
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
