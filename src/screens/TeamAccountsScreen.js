// Team Accounts (Design Head) — login accounts from /auth/users. Create new accounts and
// activate/deactivate existing ones. Head-only (backend enforces restrictTo('design_head')).
import React from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../hooks';
import { AuthAPI } from '../api/endpoints';
import { Card, Loader, ErrorView, EmptyState, Badge, RefreshScroll, FAB, colors } from '../components/ui';

const asList = (d) => (Array.isArray(d) ? d : (d?.users || d?.data || []));

export default function TeamAccountsScreen({ navigation }) {
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => AuthAPI.listUsers(), []);
  const list = asList(data);

  const toggleActive = (u) => {
    const next = !(u.isActive !== false);
    Alert.alert(next ? 'Activate account' : 'Deactivate account', `${next ? 'Activate' : 'Deactivate'} ${u.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: next ? 'Activate' : 'Deactivate', style: next ? 'default' : 'destructive', onPress: async () => {
        try { await AuthAPI.setUserActive(u._id || u.id, next); reload(); } catch (e) { Alert.alert('Could not update', e.message || ''); }
      } },
    ]);
  };

  if (loading && !data) return <View style={styles.fill}><Loader label="Loading accounts…" /></View>;
  if (error && !data) return <View style={styles.fill}><ErrorView error={error} onRetry={reload} /></View>;

  return (
    <View style={styles.fill}>
      <RefreshScroll refreshing={refreshing} onRefresh={refresh}>
        {list.length === 0 ? (
          <EmptyState icon="person-circle-outline" title="No accounts" subtitle="Create login accounts for your design team." />
        ) : list.map((u) => {
          const active = u.isActive !== false;
          return (
            <Card key={u._id || u.id} style={{ marginBottom: 11 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.name} numberOfLines={1}>{u.name}</Text>
                <Badge value={u.role === 'design_head' ? 'Design Head' : 'Design Team'} />
              </View>
              <Text style={styles.sub}>{[u.email, u.username, u.employeeId].filter(Boolean).join(' · ')}</Text>
              {u.designation ? <Text style={styles.sub}>{u.designation}</Text> : null}
              <View style={styles.footer}>
                <Badge value={active ? 'Active' : 'Inactive'} tone={active ? { fg: colors.green, bg: colors.greenSoft } : { fg: colors.red, bg: colors.redSoft }} />
                <TouchableOpacity style={styles.toggle} onPress={() => toggleActive(u)}>
                  <Ionicons name={active ? 'pause-circle-outline' : 'play-circle-outline'} size={16} color={colors.accentDark} />
                  <Text style={styles.toggleText}>{active ? 'Deactivate' : 'Activate'}</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })}
      </RefreshScroll>
      <FAB icon="person-add" label="Create account" onPress={() => navigation.navigate('CreateAccount')} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 15.5, fontWeight: '800', color: colors.text, flex: 1, marginRight: 8 },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 4 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: colors.line },
  toggleText: { fontSize: 12.5, fontWeight: '700', color: colors.accentDark },
});
