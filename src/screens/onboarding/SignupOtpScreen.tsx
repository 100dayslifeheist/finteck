import { Text } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OnboardingPlaceholder } from './OnboardingPlaceholder';

import type { OnboardingStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'SignupOtp'>;

export const SignupOtpScreen = (_props: Props) => (
  <OnboardingPlaceholder
    title="Enter the code"
    description="OTP entry placeholder while dedicated screen is built."
    currentStep={1}
    totalSteps={6}
  >
    <Text>TODO: OTP dedicated layout</Text>
  </OnboardingPlaceholder>
);
