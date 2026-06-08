const crypto = require("crypto");
const Razorpay = require("razorpay");
const Order = require("../models/OrderModel");
const Cart = require("../models/CartModel"); // Import Cart model to clear upon checkout

const checkout = async (req, res) => {
    try {
        const { userId, items, shippingDetails, totalAmount } = req.body;

        // 1. Validate payload requirements
        if (!userId || !items || items.length === 0 || !shippingDetails || !totalAmount) {
            return res.status(400).json({
                message: "Missing required checkout details. Please check your cart items or shipping address."
            });
        }

        // 2. Store order details in the Order model
        const newOrder = await Order.create({
            userId,
            items,
            shippingDetails,
            totalAmount,
            status: "Processing",
            paymentStatus: "Paid" // Card payments are simulated as success on frontend
        });

        // 3. Clear user's cart database entries upon successful order
        await Cart.deleteMany({ userId });

        res.status(201).json({
            message: "Order placed successfully!",
            orderId: newOrder._id,
            order: newOrder
        });

    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({
            message: "Internal server error during checkout.",
            error: error.message
        });
    }
};





// Initialize Razorpay Instance
const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_Sv9JlBos82FzYn",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "kC2tzoGNPeeu2hdqab37DQjO"
});

// Endpoint 1: Create secure order payload on Razorpay's end
const createRazorpayOrder = async (req, res) => {
    try {
        const { amount } = req.body; // Amount in Rupees

        if (!amount) {
            return res.status(400).json({ message: "Payment amount is required." });
        }

        const options = {
            amount: Math.round(amount * 100), // Convert Rupees to Paise (Razorpay requirement)
            currency: "INR",
            receipt: `receipt_order_${Date.now()}`
        };

        const rzpOrder = await razorpayInstance.orders.create(options);

        // Return Razorpay order details to the frontend
        res.status(201).json(rzpOrder);
    } catch (error) {
        console.error("Razorpay order creation failed:", error);
        res.status(500).json({ message: error.message });
    }
};

// Endpoint 2: Validate Signature and Save Order details securely
// const verifyPayment = async (req, res) => {
//     try {
//         const {
//             razorpay_payment_id,
//             razorpay_order_id,
//             razorpay_signature,
//             userId,
//             items,
//             shippingDetails,
//             totalAmount
//         } = req.body;
//
//         // 1. Verify Payment Authenticity via Crypto Hashing
//         const signatureBody = razorpay_order_id + "|" + razorpay_payment_id;
//         const expectedSignature = crypto
//             .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "YOUR_KEY_SECRET")
//             .update(signatureBody.toString())
//             .digest("hex");
//
//         const isSignatureValid = expectedSignature === razorpay_signature;
//
//         if (!isSignatureValid) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Transaction verification failed. Untrusted payment signatures detected."
//             });
//         }
//
//         // 2. Commit Order to Mongoose Order Table (ordertable)
//         const newOrder = await Order.create({
//             userId,
//             items,
//             shippingDetails,
//             totalAmount,
//             status: "Processing",
//             paymentStatus: "Paid",
//             paymentMethod: "Razorpay",
//             razorpayOrderId: razorpay_order_id,
//             transactionId: razorpay_payment_id
//         });
//
//         // 3. Clear shopping Cart database records
//         await Cart.deleteMany({ userId });
//
//         res.status(200).json({
//             success: true,
//             message: "Payment successfully verified and order placed!",
//             orderId: newOrder._id
//         });
//
//     } catch (error) {
//         console.error("Verification processing failure:", error);
//         res.status(500).json({
//             success: false,
//             message: "Internal server error during transaction signature verification.",
//             error: error.message
//         });
//     }
// };







// Endpoint 2: Validate Signature and Save Order details securely
const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature,
            userId,
            items,
            shippingDetails,
            totalAmount
        } = req.body;

        console.log("🔍 Verify Payload Received:", {
            razorpay_order_id,
            razorpay_payment_id,
            hasSignature: !!razorpay_signature
        });

        // CRITICAL: Check if secret key is loaded
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!keySecret) {
            console.error("❌ RAZORPAY_KEY_SECRET is missing in .env file");
            return res.status(500).json({
                success: false,
                message: "Server configuration error: Payment secret key not found"
            });
        }

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: "Missing payment details" });
        }

        // Signature Verification
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(body)
            .digest("hex");

        console.log("✅ Expected Signature:", expectedSignature);
        console.log("📩 Received Signature:", razorpay_signature);

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Invalid signature - Check your Razorpay Key Secret"
            });
        }

        // Create Order
        const newOrder = await Order.create({
            userId,
            items,
            shippingDetails,
            totalAmount,
            status: "Processing",
            paymentStatus: "Paid",
            paymentMethod: "Razorpay",
            razorpayOrderId: razorpay_order_id,
            transactionId: razorpay_payment_id
        });

        await Cart.deleteMany({ userId });

        res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            orderId: newOrder._id
        });

    } catch (error) {
        console.error("❌ Verification Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error during verification"
        });
    }
};

const getUserOrders = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json({ message: "User ID parameter is required." });
        }
        // Finds orders matching user ID and populates nested product properties
        const orders = await Order.find({ userId })
            .populate("items.productId") // Fills out product details (name, image, price)
            .sort({ createdAt: -1 });    // Sorts newest orders first
        res.status(200).json(orders);
    } catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({
            message: "Internal server error while fetching order history.",
            error: error.message
        });
    }
};






const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .sort({ createdAt: -1 })
            .populate('items.productId', 'name price image') 
            .populate('userId', 'name email') 
            .lean();

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error: Failed to fetch orders'
        });
    }
};

// Update Order Status
const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const order = await Order.findByIdAndUpdate(
            orderId,
            { status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        res.json({ success: true, data: order });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update Payment Status
const updatePaymentStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { paymentStatus } = req.body;

        const order = await Order.findByIdAndUpdate(
            orderId,
            { paymentStatus },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        res.json({ success: true, data: order });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};







module.exports = {
    createRazorpayOrder,
    verifyPayment,
    checkout,
    getUserOrders,
    getAllOrders,
    updateOrderStatus,
    updatePaymentStatus,

};