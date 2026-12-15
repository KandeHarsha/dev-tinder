const validator = require('validator');

const signUpValidator = (req) => {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName) {
        throw new Error('First name and last name are required');
    }
    if (!email || !validator.isEmail(email)) {
        throw new Error('Valid email is required');
    }
    if (!password || !validator.isStrongPassword(password)) {
        throw new Error('Password is required and must be strong');
    }

};

module.exports = { signUpValidator };