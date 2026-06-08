const express = require("express");
const router = express.Router();
const { checkout, createRazorpayOrder, verifyPayment ,getUserOrders,getAllOrders,
    updateOrderStatus,
    updatePaymentStatus } = require("../controller/oderCtrl");



router.post("/checkout", checkout);


router.post("/create-payment-order", createRazorpayOrder);

router.post("/verify-payment", verifyPayment);
router.get("/user-orders/:userId", getUserOrders);
router.get("/all_orders", getAllOrders);
router.put("/update_order_status/:orderId", updateOrderStatus);
router.put("/update_payment_status/:orderId", updatePaymentStatus); 
module.exports = router;