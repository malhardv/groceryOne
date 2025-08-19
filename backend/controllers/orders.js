import Order from '../models/Order.js';

// @desc      Get all orders
// @route     GET /api/v1/orders
// @access    Private
export const getOrders = async (req, res, next) => {
  const orders = await Order.find({ user: req.user.id });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
};

// @desc      Add order
// @route     POST /api/v1/orders
// @access    Private
export const addOrder = async (req, res, next) => {
  req.body.user = req.user.id;

  const order = await Order.create(req.body);

  res.status(201).json({
    success: true,
    data: order,
  });
};
