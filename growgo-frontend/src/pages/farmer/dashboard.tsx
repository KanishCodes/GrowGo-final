// growgo-frontend/src/pages/farmer/dashboard.tsx
import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';
import Head from 'next/head';
import { AxiosError } from 'axios';

// Define the shape of a Product object received from the backend
interface Product {
  id: string;
  name: string;
  description: string | null;
  price_per_unit: number | string; // <-- Changed to allow string as well
  unit: string;
  available_quantity: number;
  availability_date: string;
  is_available: boolean;
  createdAt: string;
}

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price_per_unit: '',
    unit: '',
    available_quantity: '',
    availability_date: '',
  });
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user && user.role === 'FARMER') {
      fetchFarmerProducts();
    }
  }, [user]);

  const fetchFarmerProducts = async () => {
    setLoadingProducts(true);
    setError('');
    try {
      const res = await api.get('/products/my-products');
      setProducts(res.data);
    } catch (error: unknown) {
      let errorMessage = 'Failed to fetch your products.';
      if (error instanceof AxiosError && error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error('Failed to fetch farmer products:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleProductFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setNewProduct({ ...newProduct, [e.target.name]: e.target.value });
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProduct(true);
    setError('');
    setSuccess('');

    if (!newProduct.name || !newProduct.price_per_unit || !newProduct.unit || !newProduct.available_quantity || !newProduct.availability_date) {
      setError('Please fill in all required product fields.');
      setSubmittingProduct(false);
      return;
    }

    if (isNaN(parseFloat(newProduct.price_per_unit)) || parseFloat(newProduct.price_per_unit) <= 0) {
      setError('Price per unit must be a positive number.');
      setSubmittingProduct(false);
      return;
    }
    if (isNaN(parseInt(newProduct.available_quantity, 10)) || parseInt(newProduct.available_quantity, 10) <= 0) {
      setError('Available quantity must be a positive integer.');
      setSubmittingProduct(false);
      return;
    }

    try {
      await api.post('/products/create', {
        ...newProduct,
        price_per_unit: parseFloat(newProduct.price_per_unit),
        available_quantity: parseInt(newProduct.available_quantity, 10),
      });
      setSuccess('Product listed successfully!');
      setNewProduct({
        name: '',
        description: '',
        price_per_unit: '',
        unit: '',
        available_quantity: '',
        availability_date: '',
      });
      fetchFarmerProducts();
    } catch (error: unknown) {
      let errorMessage = 'Failed to list product.';
      if (error instanceof AxiosError && error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error('Failed to create product:', errorMessage);
      setError(errorMessage);
    } finally {
      setSubmittingProduct(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['FARMER']}>
      <Layout title="Farmer Dashboard - GrowGo">
        <Head>
          <title>Farmer Dashboard - GrowGo</title>
        </Head>
        <h1 className="text-4xl font-bold text-green-800 mb-8">Farmer Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-2xl font-semibold text-green-700 mb-4">List a New Product</h2>
            {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
            {success && <p className="text-green-500 mb-4 text-sm">{success}</p>}
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Product Name:</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={newProduct.name}
                  onChange={handleProductFormChange}
                  className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="description" className="block text-gray-700 text-sm font-bold mb-2">Description (Optional):</label>
                <textarea
                  id="description"
                  name="description"
                  value={newProduct.description}
                  onChange={handleProductFormChange}
                  rows={3}
                  className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500"
                ></textarea>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="price_per_unit" className="block text-gray-700 text-sm font-bold mb-2">Price per Unit:</label>
                  <input
                    type="number"
                    step="0.01"
                    id="price_per_unit"
                    name="price_per_unit"
                    value={newProduct.price_per_unit}
                    onChange={handleProductFormChange}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="unit" className="block text-gray-700 text-sm font-bold mb-2">Unit (e.g., kg, dozen):</label>
                  <input
                    type="text"
                    id="unit"
                    name="unit"
                    value={newProduct.unit}
                    onChange={handleProductFormChange}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="available_quantity" className="block text-gray-700 text-sm font-bold mb-2">Available Quantity:</label>
                  <input
                    type="number"
                    id="available_quantity"
                    name="available_quantity"
                    value={newProduct.available_quantity}
                    onChange={handleProductFormChange}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="availability_date" className="block text-gray-700 text-sm font-bold mb-2">Availability Date:</label>
                  <input
                    type="date"
                    id="availability_date"
                    name="availability_date"
                    value={newProduct.availability_date}
                    onChange={handleProductFormChange}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full transition duration-300 transform hover:scale-105"
                disabled={submittingProduct}
              >
                {submittingProduct ? 'Listing Product...' : 'List Product'}
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-2xl font-semibold text-green-700 mb-4">My Listed Products</h2>
            {loadingProducts ? (
              <p className="text-gray-600">Loading your products...</p>
            ) : products.length === 0 ? (
              <p className="text-gray-600">You have not listed any products yet. Use the form on the left to add one!</p>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.id} className="border border-gray-200 p-4 rounded-lg shadow-sm bg-gray-50">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">{product.name}</h3>
                    {product.description && <p className="text-gray-600 text-sm mb-2">{product.description}</p>}
                    <p className="text-lg font-semibold text-green-600 mb-1">
                      ${parseFloat(product.price_per_unit.toString()).toFixed(2)} / {product.unit} {/* <-- FIX APPLIED HERE */}
                    </p>
                    <p className="text-gray-700 mb-1">Available Quantity: <span className="font-medium">{product.available_quantity} {product.unit}</span></p>
                    <p className="text-gray-700 text-sm">
                      Availability Date: {new Date(product.availability_date).toLocaleDateString()}
                    </p>
                    <p className={`font-semibold text-sm mt-2 ${product.is_available ? 'text-green-500' : 'text-red-500'}`}>
                      Status: {product.is_available ? 'In Stock' : 'Out of Stock'}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">Listed on: {new Date(product.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}