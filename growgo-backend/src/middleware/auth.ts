// growgo-backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config(); // Load environment variables from .env

// Define the shape of the user payload stored in the JWT
interface UserPayload {
  id: string;
  role: 'FARMER' | 'BUSINESS';
}

// Extend the Express Request interface to include a 'user' property.
// This allows us to attach user information (from the JWT) to the request object,
// making it accessible in subsequent route handlers.
declare global {
  namespace Express {
    interface Request {
      user?: UserPayload; // 'user' property can be optional initially
    }
  }
}

// Middleware to protect routes by verifying JWT token
const protect = (req: Request, res: Response, next: NextFunction) => {
  let token;

  // Check if the Authorization header exists and starts with 'Bearer '
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract the token (remove 'Bearer ' prefix)
      token = req.headers.authorization.split(' ')[1];

      // Verify the token using the JWT_SECRET from environment variables
      // The 'as string' assertion is used because process.env might return undefined
      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as UserPayload;

      // Attach the decoded user payload to the request object
      req.user = decoded;
      next(); // Call the next middleware or route handler
    } catch (error) {
      console.error("Token verification failed:", error);
      res.status(401).json({ message: 'Not authorized, token failed' }); // Respond with unauthorized status if token is invalid
    }
  }

  // If no token was found in the header
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' }); // Respond with unauthorized status if no token is provided
  }
};

// Middleware to authorize users based on their role
const authorize = (...roles: Array<'FARMER' | 'BUSINESS'>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Check if user information is present (meaning 'protect' middleware ran successfully)
    // AND if the user's role is included in the allowed roles for this route
    if (!req.user || !roles.includes(req.user.role)) {
      // Respond with forbidden status if the user's role is not authorized
      return res.status(403).json({ message: `User role ${req.user?.role || 'Guest'} is not authorized to access this route` });
    }
    next(); // User is authorized, proceed to the next middleware or route handler
  };
};

export { protect, authorize };