const nodemailer = require('nodemailer');
// require('dotenv').config();

module.exports.transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: "promatics.luvjeetsingh@gmail.com", 
        pass: "icnw sgyg twnx luvs",
    }
});