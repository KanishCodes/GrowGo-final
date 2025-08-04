import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: Array<'FARMER' | 'BUSINESS'>;
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push('/login');
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect if user role is not allowed
        if (user.role === 'FARMER') {
          router.push('/farmer/dashboard');
        } else if (user.role === 'BUSINESS') {
          router.push('/business/dashboard');
        } else {
          router.push('/login'); // Fallback
        }
      }
    }
  }, [user, isLoading, router, allowedRoles]);

  if (isLoading || !user || (allowedRoles && !allowedRoles.includes(user.role))) {
    // Optionally render a loading spinner or null
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return <>{children}</>;
};

export default ProtectedRoute;