// growgo-backend/src/controllers/productController.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma'; // Import our Prisma client instance

export const getProducts = async (req: Request, res: Response) => {
  try {
    // Fetch all products that are marked as available
    const products = await prisma.product.findMany({
      where: { is_available: true },
      include: { // Include farmer details for display
        farmer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc', // Order by creation date, newest first
      },
    });
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: 'Server error fetching products.' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  // Destructure product details from request body
  const { name, description, price_per_unit, unit, available_quantity, availability_date } = req.body;
  const farmerId = req.user?.id; // Get farmer ID from the authenticated user (attached by protect middleware)

  // Ensure farmer is authenticated
  if (!farmerId) {
    return res.status(401).json({ message: 'Not authorized: Farmer ID not found in token.' });
  }

  // Basic validation for required fields
  if (!name || !price_per_unit || !unit || !available_quantity || !availability_date) {
    return res.status(400).json({ message: 'Please provide all required product details.' });
  }

  try {
    // Create new product in the database
    const newProduct = await prisma.product.create({
      data: {
        name,
        description,
        // Convert string inputs to correct types (Decimal for price, Int for quantity)
        price_per_unit: parseFloat(price_per_unit),
        unit,
        available_quantity: parseInt(available_quantity, 10),
        availability_date: new Date(availability_date), // Convert date string to Date object
        is_available: parseInt(available_quantity, 10) > 0, // Product is available if quantity > 0
        farmerId, // Link product to the farmer
      },
    });
    res.status(201).json(newProduct);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: 'Server error creating product. Please try again.' });
  }
};

export const getFarmerProducts = async (req: Request, res: Response) => {
  const farmerId = req.user?.id; // Get farmer ID from the authenticated user

  if (!farmerId) {
    return res.status(401).json({ message: 'Not authorized: Farmer ID not found in token.' });
  }

  try {
    // Fetch all products listed by the logged-in farmer
    const products = await prisma.product.findMany({
      where: { farmerId },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching farmer's products:", error);
    res.status(500).json({ message: 'Server error fetching your products.' });
  }
};