import { fireEvent, render } from '@testing-library/react-native';

import { LanguageProvider } from '@/i18n';
import { LoginScreen } from '@/screens/onboarding/LoginScreen';
import { ThemeProvider } from '@/theme';

jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn().mockResolvedValue({ error: null }),
    },
  },
}));

const mockNavigation = {
  navigate: jest.fn(),
} as any;

const renderWithProviders = () =>
  render(
    <ThemeProvider>
      <LanguageProvider>
        <LoginScreen navigation={mockNavigation} route={{ key: 'Login', name: 'Login' } as any} />
      </LanguageProvider>
    </ThemeProvider>
  );

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('submits email credentials', async () => {
    const { getByPlaceholderText, getByText, findByText } = renderWithProviders();

    fireEvent.changeText(getByPlaceholderText('you@example.com'), 'test@example.com');
    fireEvent.changeText(getByPlaceholderText('••••••'), 'secret123');
    fireEvent.press(getByText(/Log In/i));

    await findByText(/Forgot PIN/i);
    expect(require('@/lib/supabase').supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'secret123',
    });
  });

  it('navigates to phone login flow', () => {
    const { getAllByText } = renderWithProviders();

    const toggle = getAllByText(/Use phone/i)[0];
    fireEvent.press(toggle);

    const cta = getAllByText(/Use phone/i)[1];
    fireEvent.press(cta);

    expect(mockNavigation.navigate).toHaveBeenCalledWith('SignupPhone', { mode: 'login' });
  });
});
