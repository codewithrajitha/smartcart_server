const User = require("../models/UserModel");
const Product = require("../models/ProductModel");
const bcrypt = require("bcryptjs");


const registerUser = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        console.log(req.body);

        // Check existing user
        const userExists = await User.findOne({ email });

        if (userExists) {

            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "USER"
        });

        res.status(201).json({

            message: "User Registered Successfully",

            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        // Default Admin Login
        if (
            email === "admin@gmail.com" &&
            password === "admin123"
        ) {

            return res.status(200).json({

                message: "Admin Login Successful",

                user: {
                    name: "Admin",
                    email: "admin@gmail.com",
                    role: "ADMIN"
                }
            });
        }

        // Find normal user
        const user = await User.findOne({ email });

        if (!user) {

            return res.status(400).json({
                message: "Invalid Email or Password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {

            return res.status(400).json({
                message: "Invalid Email or Password"
            });
        }

        res.status(200).json({

            message: "Login Successful",

            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};



const usergetProducts = async (req, res) => {

     const products = await Product.find();
        console.log(products);
        res.status(200).json(products);
};




const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({});      

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error: Failed to fetch users'
        });
    }
};




module.exports = {
    registerUser,
    loginUser,
    usergetProducts,
    getAllUsers 
};