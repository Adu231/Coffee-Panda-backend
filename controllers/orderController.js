import { Order } from '../models/Order.js';

// POST /api/orders
export const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, landmark, deliveryInstructions, latitude, longitude, specialInstructions, discount } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
    }
    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address is required.' });
    }

    let subtotal = 0;
    const formattedItems = [];

    for (const item of items) {
      const price = Number(item.price || 0);
      const qty = Number(item.quantity || 1);
      subtotal += price * qty;
      formattedItems.push({
        product: item.productId || item.product,
        name: item.name || 'Food Item',
        price,
        quantity: qty,
      });
    }

    const deliveryCharge = 35;
    const appliedDiscount = Number(discount || 0);
    const totalAmount = Math.max(0, subtotal + deliveryCharge - appliedDiscount);
    const orderNum = 'ORD-' + Date.now().toString().slice(-6);

    const orderData = {
      orderNumber: orderNum,
      customer: req.user.id || req.user._id,
      customerName: req.user.name || 'Customer',
      customerPhone: req.user.phone || '',
      items: formattedItems,
      subtotal: Number(subtotal.toFixed(2)),
      deliveryCharge,
      discount: appliedDiscount,
      totalAmount: Number(totalAmount.toFixed(2)),
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      orderStatus: 'Pending',
      deliveryAddress,
      landmark: landmark || '',
      deliveryInstructions: deliveryInstructions || '',
      latitude: latitude ? Number(latitude) : 18.1861,
      longitude: longitude ? Number(longitude) : 76.0416,
      specialInstructions: specialInstructions || '',
    };

    const newOrder = await Order.create(orderData);
    console.log(`[Order API] Order created in MongoDB Atlas! | Order ID: ${newOrder._id}`);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully via Cash on Delivery (COD).',
      order: newOrder,
    });
  } catch (error) {
    console.error(`❌ [Order API Error] Failed to create order in MongoDB:`, error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/orders/my-orders (Customer)
export const getCustomerOrders = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const orders = await Order.find({ customer: userId }).sort({ createdAt: -1 });
    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/orders/kitchen (Kitchen & Admin)
export const getKitchenOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      orderStatus: { $in: ['Pending', 'Accepted', 'Preparing', 'Ready'] },
    }).sort({ createdAt: 1 });
    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/orders/all (Admin)
export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) query.orderStatus = status;

    const orders = await Order.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/orders/:id
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    return res.json({ success: true, order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/orders/:id/status (Kitchen & Admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, rejectionReason } = req.body;

    const validStatuses = ['Pending', 'Accepted', 'Rejected', 'Preparing', 'Ready', 'Completed'];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found in database.' });
    }

    order.orderStatus = orderStatus;
    if (rejectionReason) order.rejectionReason = rejectionReason;
    if (orderStatus === 'Completed') order.paymentStatus = 'PAID';
    await order.save();

    console.log(`[Order API] Order ${order._id} status updated to '${orderStatus}' in MongoDB!`);

    return res.json({
      success: true,
      message: `Order status updated to '${orderStatus}'.`,
      order,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
