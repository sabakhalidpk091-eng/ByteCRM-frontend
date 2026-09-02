import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Sparkles, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Password must contain at least one uppercase letter').regex(/[0-9]/, 'Password must contain at least one number').regex(/[!@#$%^&*]/, 'Password must contain at least one special character (!@#$%^&*)'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setApiError('');
    try {
      // Register the new account
      const registerRes = await api.post('/api/auth/register', {
        name: data.fullName,
        email: data.email,
        password: data.password,
      });

      if (registerRes.data && registerRes.data.success) {
        const { token, user } = registerRes.data.data;

        // Create auth user object
        const authUser = {
          id: user.id || user._id,
          name: user.name,
          email: user.email,
          role: user.role === 'admin' ? 'System Admin' : user.role === 'manager' ? 'Sales Manager' : 'Sales Agent',
          mfaEnabled: user.mfaEnabled || false,
        };

        // Set auth state
        setAuth(authUser, token);

        // Set API default header
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Redirect to dashboard
        navigate('/dashboard');
      } else {
        throw new Error(registerRes.data?.message || 'Registration failed');
      }
    } catch (err: any) {
      const message = err.response?.data?.detail || err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-white">
      {/* Left panel - Brand Info (Split Layout) */}
      <div className="hidden lg:flex w-1/2 bg-orange-600 text-white flex-col justify-between p-12 relative overflow-hidden select-none">
        {/* Subtle background decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <div className="absolute top-[20%] left-[10%] w-[350px] h-[350px] bg-orange-500 rounded-full blur-[80px] opacity-60 pointer-events-none" />

        {/* Top brand identifier */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-white text-orange-600 flex items-center justify-center font-bold text-2xl shadow-lg">
            B
          </div>
          <span className="font-heading font-bold text-2xl tracking-tight">
            Byte<span className="text-orange-200">CRM</span>
          </span>
        </div>

        {/* Center marketing pitch */}
        <div className="max-w-md relative z-10 text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/35 border border-white/10 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join ByteCRM 2.0</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-heading font-extrabold leading-[1.15] tracking-tight">
            Transform your sales process today.
          </h2>
          <p className="text-orange-100 text-sm leading-relaxed max-w-sm">
            Create your account and start managing contacts, converting leads, tracking opportunities, and generating insights with our unified workspace.
          </p>
        </div>

        {/* Bottom copyright/version info */}
        <div className="relative z-10 text-left text-xs text-orange-200/80">
          <p>&copy; 2026 Bytewrites. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel - White registration form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-stone-50 lg:bg-white">
        <div className="w-full max-w-md bg-white border border-stone-200 lg:border-transparent p-6 sm:p-8 lg:p-0 rounded-card shadow-sm lg:shadow-none text-left space-y-8">
          {/* Header titles */}
          <div className="space-y-2">
            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-stone-900">
              Create your account
            </h3>
            <p className="text-xs sm:text-sm text-stone-500">
              Join thousands of sales teams already accelerating their pipeline with ByteCRM.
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
              label="Full Name"
              type="text"
              placeholder="John Doe"
              isRequired
              error={errors.fullName?.message}
              {...register('fullName')}
            />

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
              placeholder="Create a strong password"
              isRequired
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="text-xs text-stone-600 space-y-1">
              <p className="font-medium">Password must contain:</p>
              <ul className="list-disc list-inside space-y-0.5 text-stone-500">
                <li>At least 8 characters</li>
                <li>One uppercase letter (A-Z)</li>
                <li>One number (0-9)</li>
                <li>One special character (!@#$%^&*)</li>
              </ul>
            </div>

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              isRequired
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Create Account
            </Button>
          </form>

          {/* Footnotes */}
          <p className="text-center text-xs text-stone-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="text-orange-600 font-semibold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
