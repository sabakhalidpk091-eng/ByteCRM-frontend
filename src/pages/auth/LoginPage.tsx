import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setApiError('');
    try {
      const res = await api.post('/api/auth/login', {
        email: data.email,
        password: data.password,
      });

      if (res.data && res.data.success) {
        const { token, user } = res.data.data;
        const tempUser = {
          id: user.id || user._id,
          name: user.name,
          email: user.email,
          role: user.role === 'admin' ? 'System Admin' : user.role === 'manager' ? 'Sales Manager' : 'Sales Agent',
          mfaEnabled: true,
        };
        navigate('/mfa', {
          state: {
            tempUser,
            tempToken: token,
          },
        });
      } else {
        throw new Error(res.data?.message || 'Login failed');
      }
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Incorrect credentials or server error. Please try again.';
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-white">
      {/* Left panel - Brand Info (Split Layout) */}
      <div className="w-full lg:w-1/2 bg-orange-600 text-white flex flex-col justify-between p-8 lg:p-12 relative overflow-hidden select-none min-h-[200px] lg:min-h-screen">
        {/* Subtle background decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <div className="absolute top-[20%] left-[10%] w-[350px] h-[350px] bg-orange-500 rounded-full blur-[80px] opacity-60 pointer-events-none" />
        
        {/* Top brand identifier */}
        <div className="flex items-center gap-3 relative z-10">
          <img 
            src="/images/bytecrm-logo.svg" 
            alt="ByteCRM Logo" 
            className="h-12 w-auto"
          />
        </div>

        {/* Center marketing pitch */}
        <div className="max-w-md relative z-10 text-left space-y-4 lg:space-y-6 my-4 lg:my-0">
          <h2 className="text-3xl lg:text-4xl xl:text-5xl font-heading font-extrabold leading-[1.15] tracking-tight">
            Your complete sales & customer management platform
          </h2>
          <p className="text-orange-100 text-sm leading-relaxed max-w-sm">
            Track leads, manage contacts, close deals faster. Everything you need to grow your business in one place.
          </p>
        </div>

        {/* Bottom copyright/version info */}
        <div className="relative z-10 text-left text-xs text-orange-200/80">
          <p>&copy; 2026 Bytewrites. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel - White login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-stone-50 lg:bg-white">
        <div className="w-full max-w-md bg-white border border-stone-200 lg:border-transparent p-8 lg:p-0 rounded-card shadow-sm lg:shadow-none text-left space-y-8">
          {/* Header titles */}
          <div className="space-y-2">
            <h3 className="font-heading text-2xl font-bold text-stone-900">
              Welcome back
            </h3>
            <p className="text-sm text-stone-500">
              Enter your credentials to access your workspace.
            </p>
          </div>

          {/* Form container */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {apiError && (
              <div className="p-3 bg-red-50 border border-red-200/80 rounded-btn text-xs text-red-600 font-medium">
                {apiError}
              </div>
            )}

            <Input
              label="Email address"
              type="email"
              placeholder="name@company.com"
              isRequired
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
              isRequired
              error={errors.password?.message}
              {...register('password')}
            />

            {/* Checkboxes & Links row */}
            <div className="flex items-center justify-between text-xs select-none">
              <label className="flex items-center gap-2 cursor-pointer text-stone-600 font-medium">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500 transition-colors"
                  {...register('rememberMe')}
                />
                <span>Remember me</span>
              </label>

              <Link
                to="/forgot-password"
                className="text-orange-600 hover:text-orange-700 font-semibold focus:outline-none focus:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          {/* Footnotes */}
          <p className="text-center text-xs text-stone-500 font-medium">
            New to ByteCRM?{' '}
            <Link
              to="/register"
              className="text-orange-600 font-semibold hover:underline cursor-pointer"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
