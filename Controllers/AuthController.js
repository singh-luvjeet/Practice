const { transporter } = require('../util/mailer')
const User = require('../Models/UserModel')
const { createSecretToken } = require('../util/SecretToken')
const bcrypt = require('bcryptjs')
const ejs = require('ejs');
const fs = require('fs');
const path = require('path');
const jwt = require("jsonwebtoken");
const { default: mongoose } = require('mongoose');

module.exports.Signup = async (req, res) => {
  try {
    const { userName ,firstName, lastName, email, phone, address } = req.body
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.json({ message: 'User already exists' })
    }

    let createPass =() => {
      let length = 8,
          charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
          retVal = "";
      for (let i = 0, n = charset.length; i < length; ++i) {
          retVal += charset.charAt(Math.floor(Math.random() * n));
      }
      return retVal;
  }
    const randomPass = createPass()
    console.log('randomPass', randomPass)

    const user = await User.create({
      firstName,
      lastName,
      email,
      userName,
      password : randomPass,
      phone, address
    })
    const templatePath = path.join(__dirname, '../templates/welcome.ejs');
    const templateString = fs.readFileSync(templatePath, 'utf-8');
    const data = {
      username: userName,
    };
    const html = ejs.render(templateString, data);
    const mailOptions1 = {
        from: 'promatics.luvjeetsingh@gmail.com',
        to: email,
        // cc: 'promatics.balwinderkaur@gmail.com',
        subject: 'Welcome to Our Service!',
        html: html
    };

    const templatePath2 = path.join(__dirname, '../templates/credentials.ejs');
    const templateString2 = fs.readFileSync(templatePath2, 'utf-8');
    const data2 = {
      username: userName,
      email: email,
      password: randomPass
    };
    const html2 = ejs.render(templateString2, data2);

    const mailOptions2 = {
      from: 'promatics.luvjeetsingh@gmail.com',
      to: email,
      // cc: 'promatics.balwinderkaur@gmail.com',
      subject: 'Your Credentials',
      html: html2
  };

    try {
      
        await transporter.sendMail(mailOptions1);
        await transporter.sendMail(mailOptions2);
        console.log('Welcome email sent to:', email);
    } catch (error) {
        console.error('Error sending welcome email:', error);
    }


    const token = createSecretToken(user._id)
    res.cookie('token', token, {
      httpOnly: true, //JS can’t access the cookie
      sameSite: "lax", //sent on same-site requests
      secure: false, //works over HTTP (not just HTTPS)
      maxAge: 7 * 24 * 60 * 60 * 1000  
    })
    res
      .status(201)
      .json({ message: 'User signed in successfully', success: true, user })
  } catch (error) {
    console.error(error)
  }
}

module.exports.Login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.json({ message: 'All fields are required' })
    }
    const user = await User.findOne({ email })
    if (!user) {
      return res.json({ message: 'Incorrect password or email' })
    }

    const auth = await bcrypt.compare(password, user.password)
    console.log({auth})
    if (!auth) {
      return res.json({ message: 'Incorrect password or email' })
    }

    
    const token = createSecretToken(user._id);
    console.log('token', token)
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000  
    })


    if(user.isFirstLogin){
      
      const mailOptions = {
        from: 'promatics.luvjeetsingh@gmail.com',
        to: email,
        // cc: 'promatics.balwinderkaur@gmail.com',
        subject: 'Congratulations!',
        html: `<h1>Congratulations! You have successfully logged in!</h1>`
    };
  
      try {
          await transporter.sendMail(mailOptions);
          console.log('Congrats email sent to:', email);
      } catch (error) {
          console.error('Error sending congrats email:', error);
      }
      user.isFirstLogin = false;
      await user.save()
    }
    

    res
      .status(201)
      .json({ message: 'User logged in successfully', success: true, user })
  } catch (error) {
    console.error(error)
  }
}

module.exports.Logout = async (req, res) => {
  try {
    res.cookie('token', '', {
      httpOnly: true,
      expires: new Date(0), // expires immediately
      sameSite: "lax",
      secure: false
    });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports.changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body
  // console.log(req.user._id, 'changePAssworrrrrrrd')

  if(oldPassword === newPassword){
    res.status(400).json({ message: 'Create new Password!' })
  }

  const auth = await bcrypt.compare(oldPassword, req.user.password)
  if (!auth) {
    return res.json({ message: 'Incorrect password' })
  }

  const encryptedPassword = await bcrypt.hash(newPassword, 10)
  await User.updateOne(
    {
      _id: req.user._id
    },
    {
      $set: {
        password: encryptedPassword
      }
    }
  )

  res.status(200).json({ message: 'Password changed successfully!' })
};



module.exports.forgetPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User doesn't exist" });

    const secret = "secret";
    const token = jwt.sign({ id: user._id, email: user.email }, secret, { expiresIn: 50*60 });

     const resetURL = `http://localhost:3000/reset-password?token=${token}`;

     const mailOptions = {
      from: 'promatics.luvjeetsingh@gmail.com',
      to: email,
      // cc: 'promatics.balwinderkaur@gmail.com',
      subject: 'Forgot Password Request',
      text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
      Please click on the following link, or paste this into your browser to complete the process:\n\n
      ${resetURL}\n\n
      If you did not request this, please ignore this email and your password will remain unchanged.\n`,
  };

    try {
      await transporter.sendMail(mailOptions);
      console.log('Request sent to:', email);
    } catch (error) {
        console.error('Error sending email:', error);
    }

    res.status(200).json({ message: 'Password reset link sent' });
  } catch (error) {
    console.log('error', error)
    res.status(500).json({ message: 'Something went wrong' });
  }
}; 


module.exports.resetPassword = async (req, res) => {
  const { token } = req.query;
  const { password } = req.body;
  

  // console.log('token', token)
  // console.log('id', id)
  try {
    // const user = await User.findOne({_id : new mongoose.Types.ObjectId(id)});
    // if (!user) {
    //   return res.status(400).json({ message: "User not exists!" });vvvvv
    // }

    const secret = "secret";

    const verify = jwt.verify(token, secret, async (err, data) => {
      
      if (err) {
       return res.json({ status: false })
      } else {
        const user = await User.findById(data.id)
        if (!user) {
          return res.status(400).json({ message: "User not exists!" });
        }
        const encryptedPassword = await bcrypt.hash(password, 10);
    await User.updateOne(
      {_id : new mongoose.Types.ObjectId(data.id)},
      {
        $set: {
          password: encryptedPassword,
        },
      }
    );

    // await user.save();
      }
    });
    
    // console.log('verify', verify)
    res.status(200).json({ message: 'Password has been reset' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Something went wrong' });
  }
};



module.exports.currentUser = (req, res) => {
  try {
    // Exclude password from user data
    const { password, ...userData } = req.user._doc

    res.json(userData)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}


