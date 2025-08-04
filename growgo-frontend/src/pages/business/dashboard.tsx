// growgo-frontend/src/pages/business/dashboard.tsx
import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';
import Head from 'next/head';
import { AxiosError } from 'axios'; // Import AxiosError for robust error handling

// Define the shape of a Product object (including farmer details)
interface Product {
  id: string;
  name: string;
  description: string | null;
  price_per_unit: number | string; // Allow for string as Decimal types are often serialized as strings
  unit: string;
  available_quantity: number;
  availability_date: string;
  is_available: boolean;
  farmer: { // Include farmer details
    id: string;
    name: string | null;
    email: string;
  };
}

export default function BusinessDashboard() {
  const { user } = useAuth(); // Get authenticated user details from context
  const [products, setProducts] = useState<Product[]>([]); // State to store all available products
  const [loadingProducts, setLoadingProducts] = useState(true); // Loading state for fetching products
  const [orderMessage, setOrderMessage] = useState(''); // State for order success messages
  const [orderError, setOrderError] = useState(''); // State for order error messages
  const [quantities, setQuantities] = useState<{ [productId: string]: number }>({}); // State to manage quantities for each product input

  // Effect to fetch all available products when the component mounts or user changes
  useEffect(() => {
    // Only fetch if user is defined and is a BUSINESS
    if (user && user.role === 'BUSINESS') {
      fetchAllProducts();
    }
  }, [user]); // Rerun if user object changes

  // Function to fetch all available products from the backend
  const fetchAllProducts = async () => {
    setLoadingProducts(true);
    setOrderError(''); // Clear previous order errors
    try {
      const res = await api.get('/products'); // API call to get all available products
      setProducts(res.data); // Update state with fetched products

      // Initialize quantities state for each product to a default of 1
      const initialQuantities: { [productId: string]: number } = {};
      res.data.forEach((product: Product) => {
        initialQuantities[product.id] = 1;
      });
      setQuantities(initialQuantities);

    } catch (error: unknown) { // Use 'unknown' for robust error handling
      let errorMessage = 'Failed to fetch products.';
      if (error instanceof AxiosError && error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error('Failed to fetch products for business dashboard:', errorMessage);
      setOrderError(errorMessage);
    } finally {
      setLoadingProducts(false); // End loading
    }
  };

  // Handler for quantity input changes for a specific product
  const handleQuantityChange = (productId: string, value: string, max: number) => {
    let newQuantity = parseInt(value, 10);
    // Ensure quantity is at least 1 and not more than available
    if (isNaN(newQuantity) || newQuantity < 1) {
      newQuantity = 1;
    }
    if (newQuantity > max) {
      newQuantity = max;
    }
    // Update the quantity for the specific product in state
    setQuantities((prev) => ({
      ...prev,
      [productId]: newQuantity,
    }));
  };

  // Handler for placing an order
  const handleBuyProduct = async (productId: string) => {
    setOrderMessage(''); // Clear previous messages
    setOrderError('');

    const quantity = quantities[productId] || 1; // Get the current quantity for this product

    // Client-side validation for quantity
    if (quantity <= 0) {
      setOrderError('Quantity must be greater than zero.');
      return;
    }

    try {
      // API call to create an order
      await api.post('/orders/create', { productId, quantity });
      setOrderMessage('Order placed successfully!'); // Set success message
      fetchAllProducts(); // Refresh product list to reflect decreased quantity immediately
    } catch (error: unknown) { // Use 'unknown' for robust error handling
      let errorMessage = 'Failed to place order.';
      if (error instanceof AxiosError && error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error('Failed to place order:', errorMessage);
      setOrderError(errorMessage);
    }
  };

  return (
    // Protect this route, ensuring only BUSINESS roles can access it
    <ProtectedRoute allowedRoles={['BUSINESS']}>
      <Layout title="Business Dashboard - GrowGo">
        <Head>
          <title>Business Dashboard - GrowGo</title>
        </Head>
        <h1 className="text-4xl font-bold text-green-800 mb-8">Business Dashboard</h1>

        <h2 className="text-2xl font-semibold text-green-700 mb-4">Available Products</h2>
        {orderMessage && <p className="text-green-500 mb-4 text-sm">{orderMessage}</p>}
        {orderError && <p className="text-red-500 mb-4 text-sm">{orderError}</p>}

        {loadingProducts ? (
          <p className="text-gray-600">Loading available products...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-600">No products currently available from farmers.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h3>
                  {product.description && <p className="text-gray-600 text-sm mb-2">{product.description}</p>}
                  <p className="text-lg font-semibold text-green-600 mb-1">
                    {/* Convert price_per_unit to a number before calling toFixed() */}
                    ${parseFloat(product.price_per_unit.toString()).toFixed(2)} / {product.unit}
                  </p>
                  <p className="text-gray-700 mb-1">
                    Available: <span className="font-medium">{product.available_quantity} {product.unit}</span>
                  </p>
                  <p className="text-gray-700 text-sm mb-2">
                    Available from: {new Date(product.availability_date).toLocaleDateString()}
                  </p>
                  <p className="text-gray-500 text-sm">
                    Farmer: <span className="font-medium">{product.farmer.name || product.farmer.email}</span>
                  </p>
                </div>
                <div className="mt-4 flex items-center">
                  <input
                    type="number"
                    min="1"
                    // Set max to available quantity to prevent ordering more than available
                    max={product.available_quantity}
                    // Use product.id to get the specific quantity from state
                    value={quantities[product.id] || 1}
                    onChange={(e) => handleQuantityChange(product.id, e.target.value, product.available_quantity)}
                    className="border border-gray-300 rounded-md py-1 px-2 w-24 text-gray-700 mr-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={product.available_quantity === 0} // Disable input if product is out of stock
                  />
                  <button
                    onClick={() => handleBuyProduct(product.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline transition duration-300 transform hover:scale-105"
                    // Disable button if product is out of stock or selected quantity is invalid
                    disabled={product.available_quantity === 0 || quantities[product.id] === 0 || quantities[product.id] > product.available_quantity}
                  >
                    {product.available_quantity === 0 ? 'Out of Stock' : 'Buy Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Layout>
    </ProtectedRoute>
  );
}