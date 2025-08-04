import Layout from '@/components/Layout';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center h-full text-center py-16">
        <h1 className="text-5xl font-extrabold text-green-800 mb-6">
          Welcome to GrowGo!
        </h1>
        <p className="text-xl text-gray-700 mb-8 max-w-2xl">
          Your direct marketplace connecting farmers with businesses for fresh produce.
        </p>
        <div className="space-x-4">
          {!user && (
            <>
              <Link href="/register" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition duration-300">
                Get Started
              </Link>
              <Link href="/login" className="border border-green-600 text-green-600 hover:bg-green-100 font-bold py-3 px-6 rounded-lg text-lg transition duration-300">
                Already have an account? Login
              </Link>
            </>
          )}
          {user && user.role === 'FARMER' && (
            <Link href="/farmer/dashboard" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition duration-300">
              Go to Farmer Dashboard
            </Link>
          )}
          {user && user.role === 'BUSINESS' && (
            <Link href="/business/dashboard" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition duration-300">
              Go to Business Dashboard
            </Link>
          )}
        </div>
      </div>
    </Layout>
  );
}