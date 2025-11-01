const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  firstName:{
    type: String,
    required: true,
  },
  userName:{
    type: String,
    required: true,
  },
  lastName:{
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: [true, "Your email address is required"],
    unique: true,
  },
  phone:{
    type: String,
    required: true,
  },
  address:{
    type: String,
    required: true,
  },
  password: {
    type: String,
    // required: true
  },
  isFirstLogin: {
    type: Boolean,
    default: true
  },
},{timestamps: true});

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

module.exports = mongoose.model("User", userSchema);