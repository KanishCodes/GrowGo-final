// growgo-backend/src/controllers/authController.ts
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma'; // Import our Prisma client instance
import dotenv from 'dotenv';

dotenv.config();

// Helper function to generate JWT token
const generateToken = (id: string, role: 'FARMER' | 'BUSINESS') => {
  // Ensure JWT_SECRET is defined
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '1h', // Token expires in 1 hour
  });
};

export const registerUser = async (req: Request, res: Response) => {
  const { email, name, password, role } = req.body;

  // Basic validation
  if (!email || !password || !role) {
    return res.status(400).json({ message: 'Please enter all required fields: email, password, role.' });
  }
  if (!['FARMER', 'BUSINESS'].includes(role)) {
    return res.status(400).json({ message: 'Invalid user role. Role must be FARMER or BUSINESS.' });
  }

  try {
    // Check if user already exists
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10); // Generate a salt for hashing
    const hashedPassword = await bcrypt.hash(password, salt); // Hash the password

    // Create new user in the database
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role,
      },
      // Select specific fields to return, excluding the hashed password
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    // Respond with user details and a JWT token
    res.status(201).json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      token: generateToken(user.id, user.role),
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ message: 'Server error during registration. Please try again.' });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Basic validation
  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter email and password.' });
  }

  try {
    // Find user by email
    const user = await prisma.user.findUnique({ where: { email } });

    // Check if user exists and password matches
    if (user && (await bcrypt.compare(password, user.password))) {
      // Respond with user details and a JWT token
      res.status(200).json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        token: generateToken(user.id, user.role),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password.' });
    }
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ message: 'Server error during login. Please try again.' });
  }
};