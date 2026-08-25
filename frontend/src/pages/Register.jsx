import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      showToast('Account created — welcome to HEDONS.');
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-hedons py-20 max-w-md">
      <h1 className="font-display text-4xl mb-2">Create Account</h1>
      <p className="text-stone text-sm mb-8">Join HEDONS for faster checkout and order tracking.</p>

      <form onSubmit={submit} className="space-y-4">
        {error && <p className="care-tag !border-sale text-sale w-full">{error}</p>}
        <div>
          <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Full Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-hedons" />
        </div>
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
          <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-hedons" placeholder="03XXXXXXXXX" />
        </div>
        <div>
          <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input-hedons"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-sm text-stone mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-ink underline">
          Log in
        </Link>
      </p>
    </div>
  );
};

export default Register;
