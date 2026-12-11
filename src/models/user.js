const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  firstName: {
    type: String,
    required: true,
    minLength: 2
  },
  lastName: String, // String is shorthand for {type: String}
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  age: {type: Number, min: 18},
  gender: {
    type: String, 
    enum: ['male', 'female', 'other'],
    validate(value) {
      if (!['male', 'female', 'other'].includes(value)) {
        throw new Error('Invalid gender');
      }
    } // By default validate works on insert and not on update operations
}, 
  photoUrl: {type: String, default: 'https://37assets.37signals.com/svn/1065-IMG_2529.jpg'},
  bio: {type: String, default: 'Hey there!, I am using Dev Tinder!'},
  interests: {
    type: [String],
    validate(value) {
      if (!Array.isArray(value)) {
        throw new Error('Interests must be an array of strings');
      }
      if (value.length >10) {
        throw new Error('Interests cannot have more than 10 items');
      }
    }
}
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;