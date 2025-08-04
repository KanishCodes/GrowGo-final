import React, { ReactNode } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const Layout = ({ children, title = 'GrowGo' }: LayoutProps) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-green-700 text-white p-4 shadow-md">
        <nav className="container mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold">
            GrowGo
          </Link>
          <div className="space-x-4">
            {user ? (
              <>
                <span className="text-lg">Welcome, {user.name || user.email}! ({user.role})</span>
                {user.role === 'FARMER' && (
                  <Link href="/farmer/dashboard" className="hover:underline">
                    My Dashboard
                  </Link>
                )}
                {user.role === 'BUSINESS' && (
                  <Link href="/business/dashboard" className="hover:underline">
                    My Dashboard
                  </Link>
                )}
                <button onClick={logout} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:underline">
                  Login
                </Link>
                <Link href="/register" className="hover:underline">
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main className="flex-grow container mx-auto p-4">{children}</main>
      <footer className="bg-gray-800 text-white p-4 text-center">
        &copy; {new Date().getFullYear()} GrowGo. All rights reserved.
      </footer>
    </div>
  );
};

export default Layout;