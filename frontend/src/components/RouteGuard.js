import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const RouteGuard = ({ roles = [], children }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
    } else if (roles.length && !roles.includes(user.role)) {
      navigate('/unauthorized', { state: { requiredRole: roles[0] } });
    }
  }, [navigate, user, token, roles]);

  return user && token ? children : null;
};

// Admin route example:
// <Route path="/admin" element={
//   <RouteGuard roles={['admin']}>
//     <AdminDashboard />
//   </RouteGuard>
// } />
