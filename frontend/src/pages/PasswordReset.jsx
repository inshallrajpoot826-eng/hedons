import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-hedons py-20 max-w-md">
      <h1 className="font-display text-4xl mb-2">Reset Password</h1>
      <p className="text-stone text-sm mb-8">Enter the email associated with your account.</p>
      {sent ? (
        <p className="care-tag !border-rust text-rust w-full">
          If that account exists, reset instructions have been generated.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-hedons"
            placeholder="you@example.com"
          />
          <button disabled={loading} className="btn-primary w-full">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </div>
  );
};

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      showToast('Password reset successfully.');
      navigate('/login');
    } catch (err) {
      showToast(err.response?.data?.message || 'Reset link invalid or expired.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-hedons py-20 max-w-md">
      <h1 className="font-display text-4xl mb-8">Set New Password</h1>
      <form onSubmit={submit} className="space-y-4">
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-hedons"
          placeholder="New password"
        />
        <button disabled={loading} className="btn-primary w-full">
          {loading ? 'Saving...' : 'Save Password'}
        </button>
      </form>
    </div>
  );
};
