const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
    const { email, password, role, adminCode } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        // Determine role for token
        let tokenRole = 'userrole';

        if (role === 'adminrole') {
            // require admin passcode from env
            if (!process.env.ADMIN_PASSCODE) {
                res.status(500);
                throw new Error('Admin passcode not configured');
            }
            if (adminCode !== process.env.ADMIN_PASSCODE) {
                res.status(401);
                throw new Error('Invalid admin passcode');
            }
            tokenRole = 'adminrole';
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: tokenRole === 'adminrole' || user.isAdmin,
            role: tokenRole,
            token: generateToken(user._id, tokenRole),
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            return res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
            });
        } else {
            return res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Register error:', error);
        return res.status(400).json({ message: error.message });
    }
});

const generateToken = (id, role = 'userrole') => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d',
    });
};

module.exports = { authUser, registerUser };
