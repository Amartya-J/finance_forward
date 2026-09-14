import { NavigationContainer, DefaultTheme, type Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';

const theme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: '#2563eb', background: '#f8fafc', card: '#ffffff', text: '#0f172a' },
};

export default function App() {
  return (
    <NavigationContainer theme={theme}>
      <StatusBar style="dark" />
      <RootNavigator />
    </NavigationContainer>
  );
}
