const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: normalizedUsername });

    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    if (user.status === 'Inactive') {
      return res.status(401).json({ message: 'User account is deactivated' });
    }

    let token;
    try {
      token = generateToken(user._id);
    } catch (tokenError) {
      console.error('Token generation failed:', tokenError);
      return res.status(500).json({ message: 'Unable to create session token' });
    }

    return res.json({
      _id: user._id,
      username: user.username,
      name: user.name,
      role: user.role,
      branch: user.branch,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      message: 'Login failed. Please check the server and try again.'
    });
  }
};

exports.resetPassword = async (req, res) => {
  const { username, oldPassword, newPassword } = req.body;
  try {
    if (!username || !oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }
    
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  if (req.user) {
    res.json(req.user);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};
