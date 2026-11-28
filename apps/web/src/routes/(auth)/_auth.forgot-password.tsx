import { ForgotPasswordForm } from '@/components/auth/recovery-forms';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(auth)/_auth/forgot-password')({
  component: ForgotPasswordForm,
});
