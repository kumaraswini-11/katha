import { VerifyEmailCard } from '@/components/auth/recovery-forms';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(auth)/_auth/verify-email')({
  component: VerifyEmailCard,
});
