export type OnboardingStackParamList = {
  WhyScreen: undefined;
  WhatScreen: undefined;
  HowScreen: undefined;
  Welcome: undefined;
  Login: undefined;
  SignupPhone: { mode?: 'signup' | 'login' } | undefined;
  SignupOtp: { phone: string } | undefined;
  AccountInfo: undefined;
  SetPin: undefined;
  KycIntro: undefined;
  KycCaptureId: undefined;
  KycSelfie: undefined;
  KycPending: undefined;
};
