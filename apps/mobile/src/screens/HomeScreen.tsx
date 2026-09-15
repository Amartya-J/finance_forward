import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { DEMO_BILLS, DEMO_BUDGETS, DEMO_GOALS, DEMO_MEMBER } from '@finance-forward/shared';
import { useNavigation } from '@react-navigation/native';
import { type NativeStackNavigationProp } from '@react-navigation/native-stack';
import { type RootStackParamList } from '../navigation/RootNavigator';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return <Screen>
    <Text style={styles.greeting}>Good morning, {DEMO_MEMBER.firstName} 👋</Text>
    <Text style={styles.title}>Your money, moving forward.</Text>
    <View style={styles.balance}><Text style={styles.label}>AVAILABLE BALANCE</Text><Text style={styles.amount}>${DEMO_MEMBER.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text><Text style={styles.balanceHint}>+ $420 this month · on track</Text></View>
    <View style={styles.row}><View style={styles.stat}><Text style={styles.statValue}>${DEMO_MEMBER.monthlySpent.toLocaleString()}</Text><Text style={styles.muted}>Spent this month</Text></View><View style={styles.stat}><Text style={styles.statValue}>${(DEMO_MEMBER.monthlyIncome - DEMO_MEMBER.monthlySpent).toLocaleString()}</Text><Text style={styles.muted}>Left to plan</Text></View></View>
    <Text style={styles.section}>Quick actions</Text>
    <View style={styles.actions}><Pressable style={styles.action} onPress={() => navigation.navigate('Budget')}><Text style={styles.actionIcon}>◎</Text><Text style={styles.actionText}>Plan budget</Text></Pressable><Pressable style={styles.action} onPress={() => navigation.navigate('Resources')}><Text style={styles.actionIcon}>＋</Text><Text style={styles.actionText}>Add account</Text></Pressable><Pressable style={styles.action} onPress={() => navigation.navigate('Ambassador')}><Text style={styles.actionIcon}>↗</Text><Text style={styles.actionText}>Invite a friend</Text></Pressable></View>
    <Text style={styles.section}>Next up</Text>
    <View style={styles.card}><View><Text style={styles.cardTitle}>{DEMO_BILLS[0].name} is due soon</Text><Text style={styles.muted}>{DEMO_BILLS[0].dueDate} · ${DEMO_BILLS[0].amount.toLocaleString()}</Text></View><Text style={styles.arrow}>›</Text></View>
    <View style={styles.card}><View><Text style={styles.cardTitle}>{DEMO_GOALS[0].name}</Text><Text style={styles.muted}>${DEMO_GOALS[0].saved.toLocaleString()} of ${DEMO_GOALS[0].target.toLocaleString()}</Text></View><Text style={styles.progress}>{Math.round(DEMO_GOALS[0].saved / DEMO_GOALS[0].target * 100)}%</Text></View>
  </Screen>;
}
const styles = StyleSheet.create({ greeting: { color: '#64748b', fontSize: 15, marginBottom: 6 }, title: { color: '#0f172a', fontSize: 27, fontWeight: '800', marginBottom: 20 }, balance: { backgroundColor: '#172554', borderRadius: 22, padding: 23, marginBottom: 14 }, label: { color: '#bfdbfe', fontSize: 11, fontWeight: '700', letterSpacing: 1 }, amount: { color: '#fff', fontSize: 37, fontWeight: '800', marginVertical: 10 }, balanceHint: { color: '#a7f3d0', fontSize: 13 }, row: { flexDirection: 'row', gap: 12 }, stat: { flex: 1, backgroundColor: '#fff', borderRadius: 16, borderColor: '#e2e8f0', borderWidth: 1, padding: 16 }, statValue: { color: '#0f172a', fontSize: 18, fontWeight: '800', marginBottom: 5 }, muted: { color: '#64748b', fontSize: 13, lineHeight: 19 }, section: { color: '#0f172a', fontSize: 19, fontWeight: '800', marginTop: 25, marginBottom: 11 }, actions: { flexDirection: 'row', gap: 9 }, action: { flex: 1, backgroundColor: '#eff6ff', borderRadius: 14, padding: 12, minHeight: 78 }, actionIcon: { color: '#2563eb', fontSize: 22, fontWeight: '700', marginBottom: 8 }, actionText: { color: '#1e3a8a', fontSize: 12, fontWeight: '700' }, card: { alignItems: 'center', backgroundColor: '#fff', borderColor: '#e2e8f0', borderWidth: 1, borderRadius: 15, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, padding: 16 }, cardTitle: { color: '#0f172a', fontSize: 15, fontWeight: '700', marginBottom: 4 }, arrow: { color: '#94a3b8', fontSize: 26 }, progress: { color: '#0f766e', fontWeight: '800', fontSize: 16 } });
