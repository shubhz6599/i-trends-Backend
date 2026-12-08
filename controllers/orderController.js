const Order = require('../models/Order');
const Cart = require('../models/Cart');
const User = require("../models/User");
const TempOrder = require("../models/TempOrder");

const placeOrder = async (req, res) => {
  const { razorpay_order_id, paymentId } = req.body;

  if (!razorpay_order_id || !paymentId) {
    return res.status(400).json({ success: false, message: "Missing required fields: razorpay_order_id or paymentId" });
  }

  try {
    console.log("Step 1: Received Razorpay Order ID:", razorpay_order_id);
    console.log("Step 2: Received Payment ID:", paymentId);

    // Fetch verified TempOrder entries related to the Razorpay Order ID
    const existingOrder = await Order.findOne({ paymentId }).lean();
    if (existingOrder) {
      return res.json({ success: true, message: "Order already confirmed", order: existingOrder });
    }

    const tempOrders = await TempOrder.find({ razorpay_order_id, status: "verified" }).lean();

    if (!tempOrders || tempOrders.length === 0) {
      return res.status(404).json({ success: false, message: "No verified temporary orders found" });
    }

    console.log("Step 3: Verified TempOrders Retrieved:", tempOrders);

    // Map TempOrder data to match the Order schema
    const orderItems = tempOrders.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      variant: item.variant,
      imageUrl: item.imageUrl,
      mainOption: item.mainOption,
      subOption: item.subOption,
      productType:item.productType,
      userSelectionDetails: item.userSelectionDetails || null
    }));

    console.log("Step 4: Order Items Mapped:", orderItems);

    // Calculate the total amount
    const totalAmount = tempOrders.reduce((total, item) => total + item.price, 0);
    console.log("Step 5: Total Amount Calculated:", totalAmount);

    // Create the final order and remove its temporary entries atomically
    const mongoose = require("mongoose");
    const session = await mongoose.startSession();
    let finalOrder;
    try {
      await session.withTransaction(async () => {
        const duplicate = await Order.findOne({ paymentId }).session(session).lean();
        if (duplicate) {
          finalOrder = duplicate;
          return;
        }
        [finalOrder] = await Order.create([{
          userId: req.user.id,
          items: orderItems,
          totalAmount,
          paymentId,
          status: "processing",
        }], { session });
        await TempOrder.deleteMany({ razorpay_order_id }, { session });
      });
    } finally {
      await session.endSession();
    }

    console.log("Step 6: Final Order Created:", finalOrder);

    // Delete TempOrder entries related to the Razorpay Order ID
    console.log("Step 7: TempOrders Deleted");

    res.json({
      success: true,
      message: "Order placed successfully",
      order: finalOrder,
    });
  } catch (error) {
    console.error("Error in placeOrder:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const sendOrderPlacedMail = require("../utils/sendOrderPlacedMail");

const confirmOrder = async (req, res) => {
  try {
    const { paymentId, totalAmount, items } = req.body;
 
    const userId = req.user.id;

    const existingOrder = await Order.findOne({ paymentId });
    if (existingOrder) {
      return res.status(200).json({ success: true, message: "Order already confirmed", order: existingOrder });
    }

    const newOrder = await Order.create({ userId, items, totalAmount, paymentId });

    // ✅ Populate user to access email and name
    await newOrder.populate("userId", "name email");

    // ✅ Send order placed mail
    await sendOrderPlacedMail(newOrder);

    res.status(201).json({ success: true, message: "Order confirmed", order: newOrder });
  } catch (error) {
    res.status(500).json({ message: "Failed to confirm order" });
  }
};




const getOrdersByUser = async (req, res) => {
  try {
    const userId = req.user.id; // Get the logged-in user's ID from the token (middleware should decode this)

    // Fetch all orders for the user
    const orders = await Order.find({ userId }).select('-__v -createdAt').lean();

    if (!orders || orders.length === 0) {
      return res.status(404).json({ success: false, message: 'No orders found for this user' });
    }

    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

const getOrderDetailsById = async (req, res) => {
  try {
    const { orderId } = req.params; // Extract orderId from the request parameters

    // Fetch the order by ID
    const order = await Order.findById(orderId)
      .populate('userId', 'name email mobile address') // Populate user details
      .lean();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({
      success: true,
      order: {
        user: {
          name: order.userId.name,
          email: order.userId.email,
          mobile: order.userId.mobile,
          address: order.userId.address,
        },
        items: order.items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          variant: item.variant,
          description: item.description,
          features: item.features,
          imageUrl: item.imageUrl,
          productType:item.productType,
          userSelectionDetails: item.userSelectionDetails || null
        })),
        totalAmount: order.totalAmount,
        paymentId: order.paymentId,
        status: order.status,
      },
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const trackOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ _id: orderId, userId: req.user.id }).lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    console.error('Error tracking order:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  placeOrder,
  confirmOrder,
  getOrdersByUser,
  getOrderDetailsById,
  getMyOrders,
  trackOrder
};
