import type { ReactNode } from 'react';

import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { LanguageProvider } from '@/i18n';
import { PhoneVerificationScreen } from '@/screens/auth/PhoneVerificationScreen';
import { ThemeProvider } from '@/theme';

const mockRequestOtp = jest.fn().mockResolvedValue({ data: { user: null, session: null }, error: null });
const mockVerifyOtp = jest.fn().mockResolvedValue({ data: { user: null, session: null }, error: null });

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    status: 'signed_out',
    requestOtp: mockRequestOtp,
    verifyOtp: mockVerifyOtp,
  }),
}));

jest.mock('@/config/env', () => ({
  env: {
    supabaseUrl: 'https://example.supabase.co',
    supabaseAnonKey: 'anon-key',
    simulateOtp: false,
  },
}));

describe('PhoneVerificationScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows validation error for invalid phone number', async () => {
    const navigation = createNavigationMock();
    const { getByText, findByText } = renderWithProviders(
      <PhoneVerificationScreen navigation={navigation as any} route={mockRoute} />
    );
    fireEvent.press(getByText(/send verification code/i));

    expect(await findByText(/enter your phone number/i)).toBeTruthy();
    expect(mockRequestOtp).not.toHaveBeenCalled();
  });

  it('requests OTP and moves to the code entry stage', async () => {
    const navigation = createNavigationMock();
    const { getByPlaceholderText, getByText } = renderWithProviders(
      <PhoneVerificationScreen navigation={navigation as any} route={mockRoute} />
    );
    fireEvent.changeText(getByPlaceholderText('7XX XXX XXX'), '788123456');
    fireEvent.press(getByText(/send verification code/i));

    await waitFor(() => {
      expect(mockRequestOtp).toHaveBeenCalledTimes(1);
      expect(getByText(/enter verification code/i)).toBeTruthy();
    });
  });

  it('verifies OTP after filling all digits', async () => {
    const navigation = createNavigationMock();
    const { getByPlaceholderText, getByText, getByTestId } = renderWithProviders(
      <PhoneVerificationScreen navigation={navigation as any} route={mockRoute} />
    );
    fireEvent.changeText(getByPlaceholderText('7XX XXX XXX'), '788123456');
    fireEvent.press(getByText(/send verification code/i));

    await waitFor(() => getByText(/enter verification code/i));

    const digits = ['1', '2', '3', '4', '5', '6'];
    digits.forEach((digit, index) => {
      fireEvent.changeText(getByTestId(`otp-cell-${index}`), digit);
    });

    fireEvent.press(getByText(/verify & continue/i));

    await waitFor(() => {
      expect(mockVerifyOtp).toHaveBeenCalledWith({
        phone: '+250788123456',
        token: '123456',
      });
      expect(navigation.navigate).toHaveBeenCalledWith('AccountInfo');
    });
  });
});

const renderWithProviders = (ui: ReactNode) =>
  render(
    <ThemeProvider>
      <LanguageProvider>{ui}</LanguageProvider>
    </ThemeProvider>
  );

const createNavigationMock = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
});

const mockRoute = {
  key: 'SignupPhone',
  name: 'SignupPhone',
  params: undefined,
} as const;
