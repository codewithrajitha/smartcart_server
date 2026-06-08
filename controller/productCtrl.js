const Product = require("../models/ProductModel");



const addProduct = async (req, res) => {

    try {

        const {
            name,
            category,
            price,
            description,
            skinType,
            skinConcern
        } = req.body;

        const product = await Product.create({

            name,
            category,
            price,
            image: req.file.filename,
            description,
            skinType,
            skinConcern
        });

        res.status(201).json({

            message: "Product Added Successfully",
            product
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


const getProducts = async (req, res) => {

     const products = await Product.find();
        console.log(products)
        res.status(200).json(products);
};




const getSingleProduct = async (req, res) => {

    try {

        const product = await Product.findById(
            req.params.id
        );

        res.status(200).json(product);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


const updateProduct = async (req, res) => {

    try {

        const product = await Product.findById(
            req.params.id
        );

        if (!product) {

            return res.status(404).json({
                message: "Product not found"
            });
        }

        product.name = req.body.name;
        product.category = req.body.category;
        product.price = req.body.price;
        product.description = req.body.description;

        product.skinType =
            req.body.skinType || product.skinType;

        product.skinConcern =
            req.body.skinConcern || product.skinConcern;

        if (req.file) {

            product.image = req.file.filename;
        }

        await product.save();

        res.status(200).json({
            message: "Product Updated",
            product
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


const deleteProduct = async (req, res) => {

    try {

        await Product.findByIdAndDelete(
            req.params.id
        );

        res.status(200).json({
            message: "Product Deleted Successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    addProduct,
    getProducts,
    getSingleProduct,
    updateProduct,
    deleteProduct
};