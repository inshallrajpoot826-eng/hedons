import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate(user.role === 'admin' ? '/admin' : location.state?.from?.pathname || '/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-hedons py-20 max-w-md">
      <h1 className="font-display text-4xl mb-2">Log In</h1>
      <p className="text-stone text-sm mb-8">Welcome back to HEDONS.</p>

      <form onSubmit={submit} className="space-y-4">
        {error && <p className="care-tag !border-sale text-sale w-full">{error}</p>}
        <div>
          <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-hedons"
          />
        </div>
        <div>
          <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input-hedons"
          />
        </div>
        <Link to="/forgot-password" className="text-xs text-stone hover:text-ink block text-right">
          Forgot password?
        </Link>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p className="text-sm text-stone mt-6">
        New to HEDONS?{' '}
        <Link to="/register" className="text-ink underline">
          Create an account
        </Link>
      </p>

      <div className="mt-10 care-tag !border-stone text-stone !flex-col !items-start !gap-1 !p-4">
        <span>Demo customer: customer@hedons.pk / Hedons@Customer123</span>
        <span>Demo admin: admin@hedons.pk / Hedons@Admin123</span>
      </div>
    </div>
  );
};

export default Login;
