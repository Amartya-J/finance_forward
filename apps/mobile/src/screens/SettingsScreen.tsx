import { StyleSheet, Text } from 'react-native';
import { Screen } from '../components/Screen';
export function SettingsScreen() { return <Screen><Text style={styles.title}>Settings</Text><Text style={styles.muted}>Profile, notifications, privacy controls, and support will be available here.</Text></Screen>; }
const styles = StyleSheet.create({ title: { color: '#0f172a', fontSize: 30, fontWeight: '800', marginBottom: 12 }, muted: { color: '#64748b', fontSize: 16, lineHeight: 24 } });
