// growgo-backend/src/controllers/orderController.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { Decimal } from '@prisma/client/runtime/library'; // Import Decimal for precise calculations

export const createOrder = async (req: Request, res: Response) => {
  const { productId, quantity } = req.body;
  const businessId = req.user?.id; // Get business ID from authenticated user

  if (!businessId) {
    return res.status(401).json({ message: 'Not authorized: Business ID not found in token.' });
  }

  // Basic validation
  if (!productId || !quantity || quantity <= 0) {
    return res.status(400).json({ message: 'Invalid product ID or quantity. Quantity must be positive.' });
  }

  try {
    // Start a Prisma transaction to ensure atomicity
    // Either both product quantity is updated AND order is created, or neither happens.
    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch the product within the transaction
      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new Error('Product not found.');
      }

      if (product.available_quantity < quantity) {
        throw new Error(`Not enough quantity available for '${product.name}'. Available: ${product.available_quantity} ${product.unit}.`);
      }

      // Calculate total price. Using Decimal for precision with currency.
      const totalPrice = new Decimal(product.price_per_unit).mul(quantity);

      // 2. Decrease product quantity
      await tx.product.update({
        where: { id: productId },
        data: {
          available_quantity: product.available_quantity - quantity,
          // Update is_available status based on new quantity
          is_available: (product.available_quantity - quantity) > 0,
        },
      });

      // 3. Create the order
      const order = await tx.order.create({
        data: {
          productId,
          farmerId: product.farmerId, // Get farmerId from the fetched product
          businessId,
          quantity,
          totalPrice,
        },
      });
      return order; // Return the created order
    });

    res.status(201).json({ message: 'Order created successfully!', order: result });
  } catch (error: any) {
    console.error("Error creating order:", error);
    // Return specific error message from transaction if thrown
    res.status(400).json({ message: error.message || 'Server error creating order. Please try again.' });
  }
};

export const getBusinessOrders = async (req: Request, res: Response) => {
  const businessId = req.user?.id; // Get business ID from authenticated user

  if (!businessId) {
    return res.status(401).json({ message: 'Not authorized: Business ID not found in token.' });
  }

  try {
    // Fetch all orders placed by the logged-in business
    const orders = await prisma.order.findMany({
      where: { businessId },
      include: { // Include product and farmer details for display
        product: {
          select: {
            name: true,
            unit: true,
            price_per_unit: true,
            farmer: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching business orders:", error);
    res.status(500).json({ message: 'Server error fetching your orders.' });
  }
};

export const getFarmerOrders = async (req: Request, res: Response) => {
  const farmerId = req.user?.id; // Get farmer ID from authenticated user

  if (!farmerId) {
    return res.status(401).json({ message: 'Not authorized: Farmer ID not found in token.' });
  }

  try {
    // Fetch all orders related to products of the logged-in farmer
    const orders = await prisma.order.findMany({
      where: { farmerId },
      include: { // Include product and business details for display
        product: {
          select: {
            name: true,
            unit: true,
            price_per_unit: true,
          },
        },
        business: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching farmer's product orders:", error);
    res.status(500).json({ message: 'Server error fetching orders for your products.' });
  }
};