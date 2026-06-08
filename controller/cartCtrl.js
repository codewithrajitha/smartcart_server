const Cart = require("../models/CartModel");


// Add Product To Cart
const addToCart = async (req, res) => {

    try {

        const {
            userId,
            productId
        } = req.body;

        // Check Existing Product
        const existingProduct =
            await Cart.findOne({
                userId,
                productId
            });

        // If Product Already Exists
        if (existingProduct) {

            existingProduct.quantity += 1;

            await existingProduct.save();

            return res.status(200).json({
                message:
                    "Product Quantity Updated"
            });
        }

        // Create New Cart Product
        const cartProduct =
            await Cart.create({

                userId,

                productId,

                quantity: 1
            });

        res.status(201).json({

            message:
                "Product Added To Cart",

            cartProduct
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// Get User Cart Products
const getCartProducts = async (req, res) => {

    try {

        const cartProducts =
            await Cart.find({

                userId: req.params.userId

            }).populate("productId");

        res.status(200).json(
            cartProducts
        );

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// Remove Product From Cart
const removeCartProduct = async (req, res) => {

    try {

        await Cart.findByIdAndDelete(
            req.params.id
        );

        res.status(200).json({

            message:
                "Product Removed From Cart"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {

    addToCart,

    getCartProducts,

    removeCartProduct
};