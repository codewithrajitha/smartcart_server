const express = require("express");

const {

    addToCart,

    getCartProducts,

    removeCartProduct

} = require("../controller/cartCtrl");

const router = express.Router();


// Add Product To Cart
router.post(
    "/addtocart",
    addToCart
);


// Get User Cart Products
router.get(
    "/getcartproducts/:userId",
    getCartProducts
);


// Remove Cart Product
router.delete(
    "/removeproduct/:id",
    removeCartProduct
);


module.exports = router;