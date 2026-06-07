import { Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';

export const addOrderItems = async (req: AuthRequest, res: Response) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice
  } = req.body;

  try {
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Verify stock first
    for (const item of orderItems) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        return res.status(404).json({ message: `Product ${item.name} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for product ${item.name}` });
      }
    }

    // Deduct stock
    for (const item of orderItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        userId: req.user!.id,
        shippingAddress: JSON.stringify(shippingAddress),
        paymentMethod,
        itemsPrice: parseFloat(itemsPrice),
        taxPrice: parseFloat(taxPrice),
        shippingPrice: parseFloat(shippingPrice),
        totalPrice: parseFloat(totalPrice),
        status: 'PENDING',
        orderItems: {
          create: orderItems.map((item: any) => ({
            productId: item.productId,
            name: item.name,
            quantity: parseInt(item.quantity),
            price: parseFloat(item.price),
            image: item.image
          }))
        }
      },
      include: {
        orderItems: true
      }
    });

    return res.status(201).json(order);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        orderItems: true,
        payments: true
      }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId !== req.user?.id && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    return res.json(order);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateOrderToPaid = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { transactionId, status, amount } = req.body;

  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        isPaid: true,
        paidAt: new Date(),
        status: 'PROCESSING'
      }
    });

    await prisma.payment.create({
      data: {
        orderId: id,
        transactionId: transactionId || `TXN-${Date.now()}`,
        status: status || 'SUCCESS',
        amount: amount ? parseFloat(amount) : order.totalPrice
      }
    });

    return res.json(updatedOrder);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateOrderToDelivered = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        isDelivered: true,
        deliveredAt: new Date(),
        status: 'DELIVERED'
      }
    });

    return res.json(updatedOrder);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const dataToUpdate: any = { status };
    if (status === 'DELIVERED') {
      dataToUpdate.isDelivered = true;
      dataToUpdate.deliveredAt = new Date();
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: dataToUpdate
    });

    return res.json(updatedOrder);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        orderItems: true
      }
    });
    return res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true } }
      }
    });
    return res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getAdminAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const totalOrders = await prisma.order.count();
    const totalProducts = await prisma.product.count();
    const totalUsers = await prisma.user.count();

    const paidOrders = await prisma.order.findMany({
      where: { isPaid: true },
      select: { totalPrice: true }
    });
    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalPrice, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo }
      },
      select: {
        totalPrice: true,
        createdAt: true,
        isPaid: true
      }
    });

    const dailySales: { [date: string]: number } = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailySales[dateStr] = 0;
    }

    recentOrders.forEach(order => {
      if (order.isPaid) {
        const dateStr = order.createdAt.toISOString().split('T')[0];
        if (dailySales[dateStr] !== undefined) {
          dailySales[dateStr] += order.totalPrice;
        }
      }
    });

    const salesTrend = Object.keys(dailySales).map(key => ({
      date: key,
      revenue: dailySales[key]
    })).reverse();

    const lowStockAlerts = await prisma.product.findMany({
      where: { stock: { lt: 5 } },
      select: { id: true, name: true, stock: true },
      take: 5
    });

    return res.json({
      metrics: {
        totalOrders,
        totalProducts,
        totalUsers,
        totalRevenue
      },
      salesTrend,
      lowStockAlerts
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};
