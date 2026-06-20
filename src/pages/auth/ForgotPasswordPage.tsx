import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Sparkles, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (_data: ForgotPasswordForm) => {
    setIsLoading(true);
    setApiError('');
    try {
      // Simulate network request
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsSuccess(true);
    } catch (err: any) {
      setApiError('Unable to send link. Please verify your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-white">
      {/* Left panel - Brand Info (Split Layout) */}
      <div className="hidden lg:flex w-1/2 bg-orange-600 text-white flex-col justify-between p-12 relative overflow-hidden select-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <div className="absolute top-[20%] left-[10%] w-[350px] h-[350px] bg-orange-500 rounded-full blur-[80px] opacity-60 pointer-events-none" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-white text-orange-600 flex items-center justify-center font-bold text-2xl shadow-lg">
            B
          </div>
          <span className="font-heading font-bold text-2xl tracking-tight">
            Byte<span className="text-orange-200">CRM</span>
          </span>
        </div>

        <div className="max-w-md relative z-10 text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/35 border border-white/10 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Introducing ByteCRM 2.0</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-heading font-extrabold leading-[1.15] tracking-tight">
            Secure, reliable account recovery.
          </h2>
          <p className="text-orange-100 text-sm leading-relaxed max-w-sm">
            Lost your credentials? No worries. Provide your registered email and we'll help get your sales pipeline back up and running.
          </p>
        </div>

        <div className="relative z-10 text-left text-xs text-orange-200/80">
          <p>&copy; 2026 Bytewrites. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel - White form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-stone-50 lg:bg-white">
        <div className="w-full max-w-md bg-white border border-stone-200 lg:border-transparent p-8 lg:p-0 rounded-card shadow-sm lg:shadow-none text-left space-y-8 animate-in fade-in slide-in-from-bottom duration-250">
          
          {/* Back to Login link */}
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-800 text-xs font-medium focus:outline-none focus:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>

          {!isSuccess ? (
            <div className="space-y-6">
              {/* Header titles */}
              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold text-stone-900">
                  Reset password
                </h3>
                <p className="text-sm text-stone-500">
                  Provide your email address and we'll dispatch a link to reset your password.
                </p>
              </div>

              {/* Form */}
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

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  isLoading={isLoading}
                  rightIcon={<Mail className="w-4 h-4" />}
                >
                  Send Recovery Link
                </Button>
              </form>
            </div>
          ) : (
            // Success State UI
            <div className="space-y-6 text-center lg:text-left py-4">
              <div className="w-12 h-12 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-600 mx-auto lg:mx-0 shadow-sm animate-bounce">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold text-stone-900">
                  Link Dispatched
                </h3>
                <p className="text-sm text-stone-500 leading-relaxed">
                  We've sent recovery details to your inbox. Check your folders, including spam, and follow the link to establish a new password.
                </p>
              </div>
              <div className="pt-2">
                <Link to="/login" className="w-full">
                  <Button variant="secondary" className="w-full">
                    Return to Sign In
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
