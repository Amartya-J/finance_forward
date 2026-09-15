import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { AccountsScreen } from '../screens/AccountsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { BudgetScreen } from '../screens/BudgetScreen';
import { LearnScreen } from '../screens/LearnScreen';
import { CommunityScreen } from '../screens/CommunityScreen';
import { ResourcesScreen } from '../screens/ResourcesScreen';
import { AmbassadorScreen } from '../screens/AmbassadorScreen';

export type RootStackParamList = { Auth: undefined; App: undefined; Budget: undefined; Learn: undefined; Community: undefined; Resources: undefined; Ambassador: undefined };
export type AppTabParamList = { Home: undefined; Budget: undefined; Learn: undefined; Community: undefined; Settings: undefined };
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<AppTabParamList>();

function AppTabs() {
  return <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#2563eb', tabBarLabelStyle: { fontSize: 11, fontWeight: '600' } }}>
    <Tabs.Screen name="Home" component={HomeScreen} />
    <Tabs.Screen name="Budget" component={BudgetScreen} options={{ title: 'Plan' }} />
    <Tabs.Screen name="Learn" component={LearnScreen} />
    <Tabs.Screen name="Community" component={CommunityScreen} />
    <Tabs.Screen name="Settings" component={SettingsScreen} />
  </Tabs.Navigator>;
}

export function RootNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Auth" component={LoginScreen} />
    <Stack.Screen name="App" component={AppTabs} />
    <Stack.Screen name="Budget" component={BudgetScreen} />
    <Stack.Screen name="Learn" component={LearnScreen} />
    <Stack.Screen name="Community" component={CommunityScreen} />
    <Stack.Screen name="Resources" component={ResourcesScreen} />
    <Stack.Screen name="Ambassador" component={AmbassadorScreen} />
  </Stack.Navigator>;
}
