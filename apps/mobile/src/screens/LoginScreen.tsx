import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { type RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;
export function LoginScreen({ navigation }: Props) {
  return <Screen><View style={styles.container}>
    <Text style={styles.eyebrow}>FINANCE FORWARD</Text><Text style={styles.title}>Build a better financial future.</Text>
    <Text style={styles.subtitle}>Securely understand your money and move forward with confidence.</Text>
    <TextInput style={styles.input} placeholder="Email address" keyboardType="email-address" autoCapitalize="none" />
    <Pressable style={styles.button} onPress={() => navigation.replace('App')}><Text style={styles.buttonText}>Continue (demo)</Text></Pressable>
    <Text style={styles.note}>Demo mode is on. Your profile stays local until Supabase Auth is connected.</Text>
  </View></Screen>;
}
const styles = StyleSheet.create({ container: { flex: 1, justifyContent: 'center', gap: 16 }, eyebrow: { color: '#2563eb', fontWeight: '700', letterSpacing: 1.5 }, title: { color: '#0f172a', fontSize: 34, fontWeight: '800', lineHeight: 40 }, subtitle: { color: '#475569', fontSize: 17, lineHeight: 25, marginBottom: 16 }, input: { backgroundColor: '#fff', borderColor: '#cbd5e1', borderRadius: 12, borderWidth: 1, padding: 16, fontSize: 16 }, button: { alignItems: 'center', backgroundColor: '#2563eb', borderRadius: 12, padding: 16 }, buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' }, note: { color: '#64748b', fontSize: 12, textAlign: 'center' } });
