const express = require('express');
const router = express.Router();
const {
    addProduct,
    getProducts,
    getSingleProduct,
    updateProduct,
    deleteProduct
} = require('../controller/productCtrl');

const upload = require('../middleware/upload');
router.post('/add' , upload.single('image') , addProduct) ;
router.get('/viewproducts' , getProducts);
router.get('/getSingleProduct/:id' , getSingleProduct);
router.put('/updateProduct/:id' , upload.single("image"), updateProduct);
router.delete("/deleteProduct/:id", deleteProduct);

module.exports = router;