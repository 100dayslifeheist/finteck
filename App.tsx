import 'react-native-gesture-handler';

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LoadingOverlay } from '@/components/ui/LoadingOverlay';
import { useAuth } from '@/hooks/useAuth';
import { AuthProvider } from '@/providers/AuthProvider';
import { DashboardPlaceholder } from '@/screens/dashboard/DashboardPlaceholder';
import { ThemeProvider, useTheme } from '@/theme';
import { LanguageProvider } from '@/i18n';
import { OnboardingNavigator } from '@/navigation/OnboardingNavigator';
import { KycProvider } from '@/contexts/KycContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <Root />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const Root = () => {
  const { scheme } = useTheme();

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <AuthGate />
    </>
  );
};

const AuthGate = () => {
  const { status } = useAuth();

  if (status === 'checking') {
    return <LoadingOverlay message="Checking your session..." />;
  }

  if (status === 'authenticated') {
    return <DashboardPlaceholder />;
  }

  return (
    <KycProvider>
      <OnboardingNavigator />
    </KycProvider>
  );
};
