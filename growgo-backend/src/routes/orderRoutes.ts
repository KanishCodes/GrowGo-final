// growgo-backend/src/routes/orderRoutes.ts
import { Router } from 'express';
import { createOrder, getBusinessOrders, getFarmerOrders } from '../controllers/orderController';
import { protect, authorize } from '../middleware/auth'; // Import our middleware

const router = Router();

// POST /api/orders/create: Protected route for BUSINESS users to create an order
router.post('/create', protect, authorize('BUSINESS'), createOrder);

// GET /api/orders/my-orders: Protected route for BUSINESS users to view their placed orders
router.get('/my-orders', protect, authorize('BUSINESS'), getBusinessOrders);

// GET /api/orders/product-orders: Protected route for FARMERs to view orders for their products
router.get('/product-orders', protect, authorize('FARMER'), getFarmerOrders);

export default router;