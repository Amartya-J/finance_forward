import { StyleSheet, Text } from 'react-native';
import { Screen } from '../components/Screen';
export function AccountsScreen() { return <Screen><Text style={styles.title}>Accounts</Text><Text style={styles.muted}>Your connected accounts will live here. Plaid and account syncing are planned for the next milestone.</Text></Screen>; }
const styles = StyleSheet.create({ title: { color: '#0f172a', fontSize: 30, fontWeight: '800', marginBottom: 12 }, muted: { color: '#64748b', fontSize: 16, lineHeight: 24 } });
