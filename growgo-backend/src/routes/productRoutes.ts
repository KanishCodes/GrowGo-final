// growgo-backend/src/routes/productRoutes.ts
import { Router } from 'express';
import { getProducts, createProduct, getFarmerProducts } from '../controllers/productController';
import { protect, authorize } from '../middleware/auth'; // Import our middleware

const router = Router();

// GET /api/products/: Public route to fetch all available products
router.get('/', getProducts);

// POST /api/products/create: Protected route for FARMERs to create a new product
router.post('/create', protect, authorize('FARMER'), createProduct);

// GET /api/products/my-products: Protected route for FARMERs to view their own products
router.get('/my-products', protect, authorize('FARMER'), getFarmerProducts);

export default router;