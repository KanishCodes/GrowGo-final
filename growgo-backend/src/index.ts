import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'; // For handling CORS if frontend is on a different port/domain
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json()); // Body parser for JSON
app.use(cors()); // Enable CORS

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.get('/', (req, res) => {
  res.send('GrowGo API is running...');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});