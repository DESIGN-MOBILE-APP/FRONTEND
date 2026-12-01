// Pending Approvals (Design Head) — requests submitted/resubmitted for approval. Tap to open the
// request and approve / request changes / reject. Live from /requests.
import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../hooks';
import { RequestsAPI } from '../api/endpoints';
import { Card, Loader, ErrorView, EmptyState, Badge, RefreshScroll, colors } from '../components/ui';

const asList = (d) => (Array.isArray(d) ? d : (d?.requests || d?.data || d?.items || []));
const isPending = (s = '') => /submitted for approval|resubmitted|pending review/i.test(String(s));

export default function PendingApprovalsScreen({ navigation }) {
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => RequestsAPI.list(), []);
  const list = useMemo(() => asList(data).filter((r) => isPending(r.status)), [data]);

  if (loading && !data) return <View style={styles.fill}><Loader label="Loading approvals…" /></View>;
  if (error && !data) return <View style={styles.fill}><ErrorView error={error} onRetry={reload} /></View>;

  return (
    <View style={styles.fill}>
      <RefreshScroll refreshing={refreshing} onRefresh={refresh}>
        {list.length === 0 ? (
          <EmptyState icon="checkmark-done-outline" title="Nothing awaiting approval" subtitle="Submitted designs will appear here for review." />
        ) : list.map((r) => (
          <Card key={r.id || r._id} style={{ marginBottom: 11, borderLeftWidth: 4, borderLeftColor: colors.amber }} onPress={() => navigation.navigate('RequestDetail', { id: r.id || r._id })}>
            <View style={styles.rowBetween}>
              <Text style={styles.name} numberOfLines={1}>{r.projectName || r.customerName || r.id}</Text>
              <Badge value={r.status} />
            </View>
            <Text style={styles.sub} numberOfLines={1}>{[r.id, r.projectType, r.requirement].filter(Boolean).join(' · ')}</Text>
            <View style={styles.footer}>
              <Text style={styles.meta}><Ionicons name="person-outline" size={12} color={colors.muted} /> {r.assignedDesigner || 'Unassigned'}</Text>
              <Text style={styles.review}>Review →</Text>
            </View>
          </Card>
        ))}
      </RefreshScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 15.5, fontWeight: '800', color: colors.text, flex: 1, marginRight: 8 },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 5 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11 },
  meta: { fontSize: 12.5, color: colors.muted },
  review: { fontSize: 12.5, fontWeight: '800', color: colors.accent },
});
