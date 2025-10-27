import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import API from '../utils/axios';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1 = login, 2 = otp
  const [loading, setLoading] = useState(false);
  const [otpSuccess, setOtpSuccess] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loginRes = await API.post('/admin/login', { email, password });

      if (loginRes.data.status === 1) {
        const token = loginRes.data.token;
        localStorage.setItem('adminLoginToken', token);

        const otpRes = await API.post(
          '/admin/otp/sendOtp',
          { email },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        Swal.fire({
          icon: 'success',
          toast: true,
          position: 'top-end',
          title: otpRes.data.msg || 'OTP sent to your email',
          timer: 3000,
          showConfirmButton: false,
          customClass: {
            popup: 'custom-toast',
            title: 'custom-toast-title',
            icon: 'custom-toast-icon',
          },
        });

        setStep(2);
      } else {
        throw new Error('Login status invalid');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.msg || 'Login failed';
      Swal.fire({
        icon: 'error',
        toast: true,
        position: 'top-end',
        title: errorMessage,
        timer: 3000,
        showConfirmButton: false,
        customClass: {
          popup: 'custom-toast-error',
          title: 'custom-toast-title',
          icon: 'custom-toast-icon',
        },
      });
    } finally {
      setLoading(false);
    }
  };

const handleVerifyOtp = async (e) => {
  e.preventDefault();
  if (!otp) return;
  setLoading(true);
  try {
    const token = localStorage.getItem('adminLoginToken');
    const res = await API.post(
      '/admin/otp/otpVerify',
      { email, otp },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (res.data.status === 1) {
      setOtpSuccess(true); //

      localStorage.setItem('adminToken', res.data.token);
      localStorage.setItem('adminRole', res.data.role || res.data.admin?.role || '');
      localStorage.removeItem('adminLoginToken');

      Swal.fire({
        icon: 'success',
        toast: true,
        position: 'top-end',
        title: 'Login successful',
        timer: 3000,
        showConfirmButton: false,
        customClass: {
          popup: 'custom-toast',
          title: 'custom-toast-title',
          icon: 'custom-toast-icon',
        },
        didClose: () => {
          navigate('/');
        },
      });
    } else {
      // Don't disable on failure
      Swal.fire({
        icon: 'error',
        toast: true,
        position: 'top-end',
        title: res.data.msg || 'OTP verification failed',
        timer: 3000,
        showConfirmButton: false,
        customClass: {
          popup: 'custom-toast-error',
          title: 'custom-toast-title',
          icon: 'custom-toast-icon',
        },
      });
    }
  } catch (err) {
    Swal.fire({
      icon: 'error',
      toast: true,
      position: 'top-end',
      title: err.response?.data?.msg || 'Login failed',
      timer: 3000,
      showConfirmButton: false,
      customClass: {
        popup: 'custom-toast-error',
        title: 'custom-toast-title',
        icon: 'custom-toast-icon',
      },
    });
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
      <form
        className="p-4 border rounded border-0 w-100 bg-white"
        style={{ maxWidth: '400px' }}
        onSubmit={step === 1 ? handleLogin : handleVerifyOtp}
      >
        <h2 className="text-center mb-4">Admin Login</h2>

        <div className="form-group mb-3">
          <input
            type="email"
            className="form-control bg-white"
            required
            disabled={step === 2}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder=""
          />
          <label>Email</label>
        </div>

        <div className="form-group mb-3">
          <input
            type="password"
            className="form-control bg-white"
            required
            disabled={step === 2}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder=""
          />
          <label>Password</label>
        </div>

        {step === 2 && (
          <div className="form-group mb-4">
            <input
              type="text"
              className="form-control"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder=""
            />
            <label>Enter OTP</label>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading ||otpSuccess|| (step === 2 && !otp)}
        >
          {loading
            ? step === 1
              ? 'Verifying...'
              : 'Verifying OTP...'
            : step === 1
              ? 'Send OTP'
              : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
