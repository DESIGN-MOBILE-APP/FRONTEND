// Design Requests — Head sees all requests; a Team member sees work assigned to them.
// Search + status filter chips (exactly the web app's options). Tap a card to open the request.
import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../hooks';
import { useAuth } from '../auth/AuthContext';
import { RequestsAPI } from '../api/endpoints';
import { Card, Loader, ErrorView, EmptyState, Badge, RefreshScroll, FAB, colors } from '../components/ui';
import { radius } from '../theme';
import { STATUS_FILTER } from '../constants';

const asList = (d) => (Array.isArray(d) ? d : (d?.requests || d?.data || d?.items || []));

export default function RequestsScreen({ navigation }) {
  const { isHead } = useAuth();
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => (isHead ? RequestsAPI.list() : RequestsAPI.mine()), [isHead]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All statuses');
  const all = useMemo(() => asList(data), [data]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((r) => {
      if (status !== 'All statuses' && String(r.status) !== status) return false;
      if (!needle) return true;
      return [r.id, r.projectName, r.customerName, r.projectType, r.assignedDesigner, r.requirement].filter(Boolean).join(' ').toLowerCase().includes(needle);
    });
  }, [all, q, status]);

  if (loading && !data) return <View style={styles.fill}><Loader label="Loading requests…" /></View>;
  if (error && !data) return <View style={styles.fill}><ErrorView error={error} onRetry={reload} /></View>;

  return (
    <View style={styles.fill}>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput style={styles.search} value={q} onChangeText={setQ} placeholder="Search requests" placeholderTextColor={colors.muted} />
        {q ? <TouchableOpacity onPress={() => setQ('')}><Ionicons name="close-circle" size={18} color={colors.muted} /></TouchableOpacity> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chips}>
        {STATUS_FILTER.map((f) => {
          const on = status === f;
          const n = f === 'All statuses' ? all.length : all.filter((r) => String(r.status) === f).length;
          return (
            <TouchableOpacity key={f} onPress={() => setStatus(f)} style={[styles.chip, on && styles.chipOn]}>
              <Text style={[styles.chipText, on && { color: colors.white }]}>{f === 'All statuses' ? 'All' : f}{n ? ` ${n}` : ''}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <RefreshScroll refreshing={refreshing} onRefresh={refresh} contentStyle={{ paddingTop: 6 }}>
        {list.length === 0 ? (
          <EmptyState icon="documents-outline" title="No requests found" subtitle={q || status !== 'All statuses' ? 'Try a different search or filter.' : 'Design requests will appear here.'} />
        ) : list.map((r) => (
          <Card key={r.id || r._id} style={{ marginBottom: 11 }} onPress={() => navigation.navigate('RequestDetail', { id: r.id || r._id })}>
            <View style={styles.rowBetween}>
              <Text style={styles.name} numberOfLines={1}>{r.projectName || r.customerName || r.id}</Text>
              <Badge value={r.status} />
            </View>
            <Text style={styles.sub} numberOfLines={1}>{[r.id, r.projectType, r.requirement].filter(Boolean).join(' · ')}</Text>
            <View style={styles.footer}>
              <Text style={styles.eng}><Ionicons name="person-outline" size={12} color={colors.muted} /> {r.assignedDesigner || 'Unassigned'}</Text>
              <View style={styles.footRight}>
                {r.priority ? <Badge value={r.priority} /> : null}
                {r.dueDate ? <Text style={styles.due}>Due {r.dueDate}</Text> : null}
              </View>
            </View>
          </Card>
        ))}
      </RefreshScroll>
      {isHead ? <FAB icon="add" label="New request" onPress={() => navigation.navigate('NewRequest')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, margin: 16, marginBottom: 8, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  search: { flex: 1, paddingVertical: 11, fontSize: 15, color: colors.text },
  chipsScroll: { flexGrow: 0, flexShrink: 0, maxHeight: 44, marginBottom: 2 },
  chips: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  chip: { height: 34, paddingHorizontal: 14, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontSize: 12.5, fontWeight: '700', color: colors.text },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 15.5, fontWeight: '800', color: colors.text, flex: 1, marginRight: 8 },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 5 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11 },
  footRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eng: { fontSize: 12.5, color: colors.muted },
  due: { fontSize: 12, color: colors.muted },
});
