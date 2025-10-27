import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import API from '../utils/axios';

const PrivateRoute = ({ children, allowedRoles }) => {
  const [authorized, setAuthorized] = useState(null);
  const [redirectToLogin, setRedirectToLogin] = useState(false);
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        Swal.fire({
          title: 'Session Expired',
          text: 'Please login to continue.',
          icon: 'warning',
          confirmButtonText: 'OK',
          customClass: {
            popup: 'small-alert',
          },
        }).then(() => {
          setRedirectToLogin(true);
        });
        return;
      }

      try {
        const res = await API.get('/admin/verify-token', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const userRole = res.data.role;

        if (allowedRoles && !allowedRoles.includes(userRole)) {
          setAuthorized(false);
        } else {
          setAuthorized(true);
        }

      } catch (err) {
        localStorage.removeItem('adminToken');

        Swal.fire({
          title: 'Authentication Failed',
          text:
            err.response?.data?.message === 'Token expired'
              ? 'Your session has expired. Please login again.'
              : 'Authentication failed. Please login again.',
          icon: 'error',
          confirmButtonText: 'OK',
          customClass: {
            popup: 'small-alert',
          },
        }).then(() => {
          setRedirectToLogin(true);
        });
      }
    };

    verifyToken();
  }, [token, allowedRoles]);

  if (redirectToLogin) return <Navigate to="/login" replace />;
  if (authorized === null) return <div>Loading...</div>;
  if (!authorized) return <Navigate to="/unauthorized" replace />;

  return children;
};

export default PrivateRoute;
