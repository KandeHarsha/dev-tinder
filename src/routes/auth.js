const express = require('express');
const User = require('../models/user');
const { signUpValidator } = require('../utils/validator');
const bcrypt = require('bcrypt');
const authRouter = express.Router();
const { hashPassword } = require('../utils/helper');

authRouter.post('/register', async(req, res) => {
    const { firstName, lastName, email, password, age, gender, photoUrl, bio, interests } = req.body;
    try {
        // Validate the request body for required fields and strong password
        signUpValidator(req);

        // Encrypt the password before saving the user
        const hashedPassword = await hashPassword(password);

        // Create a new user instance with the validated data
        const newUser = new User({ firstName, lastName, email, password: hashedPassword, age, gender, photoUrl, bio, interests });
        await newUser.save();
        res.json({ message: "User Added successfully!", data: newUser });
    } catch (error) {
        res.status(500).send("ERROR" +  error.message );
    }
})

authRouter.post('/login', async(req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const isMatch = await user.validatePassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        // create a jwt token with user id
        var token = await user.generateAuthToken();

        // Set the JWT token as an HTTP-only cookie
        res.cookie('token', token, { httpOnly: true });

        res.status(200).json({ message: 'Login successful', user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

authRouter.post('/logout', (req, res) => {
    res.cookie('token', '', { httpOnly: true, expires: new Date(0) })
    .status(200)
    .json({ message: 'Logout successful' });
});

module.exports = authRouter;