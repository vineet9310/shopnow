import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import axiosClient from '../utils/axios';
import { setCredentials, selectIsAuthenticated } from '../redux/slices/authSlice';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const redirectPath = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Safeguard: Redirect if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password');
      return;
    }

    try {
      setLoading(true);
      // Direct post request to MERN auth endpoint
      const response = await axiosClient.post('/auth/login', { email, password });
      
      // Dispatch setCredentials to persist token and user info
      dispatch(setCredentials(response));
      
      navigate(redirectPath, { replace: true });
    } catch (error) {
      console.error('Authentication Login Failure:', error.message);
      setErrorMsg(error.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-tr from-dark-50 via-white to-primary-50">
      <div className="max-w-md w-full">
        {/* Brand visual header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
              S
            </div>
            <span className="text-2xl font-extrabold text-dark-900 tracking-tight">
              Shop<span className="text-primary-500">Now</span>
            </span>
          </Link>
          <h2 className="text-3xl font-extrabold text-dark-900 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-sm text-dark-500 mt-2">
            Enter your credentials to manage your cart and purchases.
          </p>
        </div>

        {/* Floating Form Card */}
        <div className="glass-card p-8 shadow-premium border border-white/50 bg-white/80">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-start gap-2.5">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-dark-400">
                  <Mail size={18} />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input pl-11"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="password" className="form-label mb-0">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-dark-400">
                  <Lock size={18} />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input pl-11"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Logging you in...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Seeding Demo Helper Note */}
          <div className="mt-6 p-3 bg-primary-50/50 rounded-xl border border-primary-100/50 text-xs text-primary-700 leading-relaxed">
            <span className="font-bold block mb-0.5">💡 Demo Accounts:</span>
            Customer: <code className="bg-white/80 px-1 py-0.5 rounded">user@shopnow.com</code> / <code className="bg-white/80 px-1 py-0.5 rounded">userpassword123</code><br />
            Admin: <code className="bg-white/80 px-1 py-0.5 rounded">admin@shopnow.com</code> / <code className="bg-white/80 px-1 py-0.5 rounded">adminpassword123</code>
          </div>

          <div className="mt-6 text-center text-sm text-dark-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-primary-500 hover:text-primary-600 underline">
              Create one now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
