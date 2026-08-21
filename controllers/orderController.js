import { Order } from '../models/Order.js';
import { isDbConnected } from '../config/db.js';

let initialOrders = [
  {
    id: 'ord_1001',
    orderNumber: 'ORD-2026-1001',
    customer: 'user_customer_001',
    customerName: 'John Doe',
    customerPhone: '+1234567892',
    items: [
      { product: 'prod_01', name: 'Panda Signature Caramel Macchiato', price: 4.29, quantity: 2 },
      { product: 'prod_03', name: 'Classic Butter Croissant', price: 2.99, quantity: 1 },
    ],
    subtotal: 11.57,
    deliveryCharge: 2.5,
    discount: 0,
    totalAmount: 14.07,
    paymentMethod: 'COD',
    paymentStatus: 'PENDING',
    orderStatus: 'Pending',
    deliveryAddress: '42 Baker Street, Apt 4B, Foodville',
    latitude: 37.7749,
    longitude: -122.4194,
    specialInstructions: 'Extra caramel on Macchiato please!',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ord_1002',
    orderNumber: 'ORD-2026-1002',
    customer: 'user_customer_001',
    customerName: 'John Doe',
    customerPhone: '+1234567892',
    items: [
      { product: 'prod_04', name: 'Smoked Turkey & Swiss Panini', price: 7.99, quantity: 1 },
      { product: 'prod_02', name: 'Iced Hazelnut Latte', price: 5.49, quantity: 1 },
    ],
    subtotal: 13.48,
    deliveryCharge: 2.5,
    discount: 1.5,
    totalAmount: 14.48,
    paymentMethod: 'COD',
    paymentStatus: 'PENDING',
    orderStatus: 'Preparing',
    deliveryAddress: '78 Ocean Drive, Suite 10, Foodville',
    latitude: 37.7833,
    longitude: -122.4167,
    specialInstructions: 'Well toasted panini',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
];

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
        product: item.productId || item.product || 'prod_' + Date.now(),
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
      customerName: req.user.name || 'Valued Customer',
      customerPhone: req.user.phone || '+91 98765 43210',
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

    let newOrder;
    if (isDbConnected()) {
      try {
        newOrder = await Order.create(orderData);
      } catch (_) {}
    }

    if (!newOrder) {
      newOrder = {
        id: 'ord_' + Date.now(),
        ...orderData,
        createdAt: new Date().toISOString(),
      };
      initialOrders.unshift(newOrder);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully via Cash on Delivery (COD).',
      order: newOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    let orders = [];
    if (isDbConnected()) {
      try {
        orders = await Order.find({ customer: userId }).sort({ createdAt: -1 });
      } catch (_) {}
    }

    if (!orders || orders.length === 0) {
      orders = initialOrders.filter((o) => o.customer === userId || o.customer === 'user_customer_001');
    }

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getKitchenOrders = async (req, res) => {
  try {
    let orders = [];
    if (isDbConnected()) {
      try {
        orders = await Order.find({
          orderStatus: { $in: ['Pending', 'Accepted', 'Preparing', 'Ready'] },
        }).sort({ createdAt: 1 });
      } catch (_) {}
    }

    if (!orders || orders.length === 0) {
      orders = initialOrders.filter((o) => ['Pending', 'Accepted', 'Preparing', 'Ready'].includes(o.orderStatus));
    }

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let orders = [];
    if (isDbConnected()) {
      try {
        let query = {};
        if (status) query.orderStatus = status;
        orders = await Order.find(query).sort({ createdAt: -1 });
      } catch (_) {}
    }

    if (!orders || orders.length === 0) {
      orders = initialOrders;
      if (status) {
        orders = orders.filter((o) => o.orderStatus === status);
      }
    }

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    let order;
    if (isDbConnected()) {
      try {
        order = await Order.findById(id);
      } catch (_) {}
    }

    if (!order) {
      order = initialOrders.find((o) => o.id === id || o._id === id);
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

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

    let order;
    if (isDbConnected()) {
      try {
        order = await Order.findById(id);
        if (order) {
          order.orderStatus = orderStatus;
          if (rejectionReason) order.rejectionReason = rejectionReason;
          if (orderStatus === 'Completed') order.paymentStatus = 'PAID';
          await order.save();
        }
      } catch (_) {}
    }

    if (!order) {
      const idx = initialOrders.findIndex((o) => o.id === id || o._id === id);
      if (idx !== -1) {
        initialOrders[idx].orderStatus = orderStatus;
        if (rejectionReason) initialOrders[idx].rejectionReason = rejectionReason;
        if (orderStatus === 'Completed') initialOrders[idx].paymentStatus = 'PAID';
        order = initialOrders[idx];
      }
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    res.json({
      success: true,
      message: `Order status updated to '${orderStatus}'.`,
      order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
