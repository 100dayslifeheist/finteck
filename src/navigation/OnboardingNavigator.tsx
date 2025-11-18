import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen } from '@/screens/onboarding/LoginScreen';
import { WhyScreen } from '@/screens/onboarding/WhyScreen';
import { WhatScreen } from '@/screens/onboarding/WhatScreen';
import { HowScreen } from '@/screens/onboarding/HowScreen';
import { WelcomeScreen } from '@/screens/onboarding/WelcomeScreen';
import { PhoneVerificationScreen } from '@/screens/auth/PhoneVerificationScreen';
import { SignupOtpScreen } from '@/screens/onboarding/SignupOtpScreen';
import { AccountInfoScreen } from '@/screens/onboarding/AccountInfoScreen';
import { SetPinScreen } from '@/screens/onboarding/SetPinScreen';
import { KycIntroScreen } from '@/screens/onboarding/KycIntroScreen';
import { KycCaptureScreen } from '@/screens/onboarding/KycCaptureScreen';
import { KycSelfieScreen } from '@/screens/onboarding/KycSelfieScreen';
import { KycPendingScreen } from '@/screens/onboarding/KycPendingScreen';
import type { OnboardingStackParamList } from './types';
import { useTheme } from '@/theme';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export const OnboardingNavigator = () => {
  const { colors, scheme } = useTheme();

  return (
    <NavigationContainer theme={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator
        initialRouteName="WhyScreen"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.appBackground },
        }}
      >
        <Stack.Screen name="WhyScreen" component={WhyScreen} />
        <Stack.Screen name="WhatScreen" component={WhatScreen} />
        <Stack.Screen name="HowScreen" component={HowScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignupPhone" component={PhoneVerificationScreen} />
        <Stack.Screen name="SignupOtp" component={SignupOtpScreen} />
        <Stack.Screen name="AccountInfo" component={AccountInfoScreen} />
        <Stack.Screen name="SetPin" component={SetPinScreen} />
        <Stack.Screen name="KycIntro" component={KycIntroScreen} />
        <Stack.Screen name="KycCaptureId" component={KycCaptureScreen} />
        <Stack.Screen name="KycSelfie" component={KycSelfieScreen} />
        <Stack.Screen name="KycPending" component={KycPendingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
