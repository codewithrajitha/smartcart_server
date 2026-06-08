const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

     image: {
        type: String,
        required: true
    },


    description: {
        type: String,
        required: true
    },
    skinType: { 
        type: String, 
        enum: ["Oily", "Dry", "Normal", "Combination", "Sensitive", "All"], 
        default: "All" 
    },
    skinConcern: { 
        type: String, 
        enum: [
            "Acne",         
            "Dark Circles",  
            "Wrinkles",      
            "Dark Spots",   
            "Redness",       
            "Dryness",       
            "Large Pores",   
            "Dullness",      
            "General"        
        ], 
        default: "General" 
    }

}, {
    timestamps: true
});

const Product = mongoose.model(
    "Product",
    productSchema
);

module.exports = Product;