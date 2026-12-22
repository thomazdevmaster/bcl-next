'use client';

import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GestaoModuleGuard } from '@/components/gestao/GestaoModuleGuard';
import { GestaoSignupApprovalRedirect } from '@/components/gestao/GestaoSignupApprovalRedirect';
import { useAuth } from '@/contexts/AuthContext';

export default function GestaoLayout({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, isHydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      router.replace('/login');
    }
  }, [isHydrated, isLoggedIn, router]);

  if (!isHydrated || !isLoggedIn) return null;
  return (
    <>
      <Suspense fallback={null}>
        <GestaoSignupApprovalRedirect />
      </Suspense>
      <GestaoModuleGuard>{children}</GestaoModuleGuard>
    </>
  );
}
