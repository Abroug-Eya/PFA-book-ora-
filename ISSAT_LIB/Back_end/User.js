const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },

  email: { type: String, required: true, unique: true },

  userRole: {
    type: String,
    enum: ["student", "professor"],
    required: true,
  },

  department: {
    type: String,
    required: true,
  },

  level: {
    type: String,
    required: function () {
      return this.userRole === "student";
    },
  },

  specialization: {
    type: String,
    required: function () {
      return this.userRole === "professor";
    },
  },

  phone: String,

  password: { type: String, required: true },

  createdAt: { type: Date, default: Date.now },
  score: { type: Number, default: 0 },
});
module.exports = mongoose.model('User', userSchema);