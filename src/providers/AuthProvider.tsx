import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import type { AuthOtpResponse, AuthResponse, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type PhoneParams = {
  phone: string;
};

type VerifyOtpParams = PhoneParams & {
  token: string;
};

type AuthStatus = 'checking' | 'signed_out' | 'authenticated';

type AuthContextValue = {
  session: Session | null;
  status: AuthStatus;
  requestOtp: (params: PhoneParams) => Promise<AuthOtpResponse>;
  verifyOtp: (params: VerifyOtpParams) => Promise<AuthResponse>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.warn('[AuthProvider] Failed to fetch session', error.message);
      }

      if (isMounted) {
        setSession(data.session ?? null);
        setIsLoadingSession(false);
      }
    };

    hydrateSession();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const requestOtp = async ({ phone }: PhoneParams) => {
    const result = await supabase.auth.signInWithOtp({
      phone,
      options: {
        channel: 'sms',
        shouldCreateUser: true,
      },
    });

    if (result.error) {
      console.warn('[AuthProvider] OTP request failed', result.error.message);
    }

    return result;
  };

  const verifyOtp = async ({ phone, token }: VerifyOtpParams) => {
    const result = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });

    if (result.error) {
      console.warn('[AuthProvider] OTP verification failed', result.error.message);
    }

    if (result.data.session) {
      setSession(result.data.session);
    }

    return result;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.warn('[AuthProvider] Sign out failed', error.message);
    }
  };

  const value: AuthContextValue = useMemo(
    () => ({
      session,
      status: isLoadingSession ? 'checking' : session ? 'authenticated' : 'signed_out',
      requestOtp,
      verifyOtp,
      signOut,
    }),
    [session, isLoadingSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }

  return context;
};
