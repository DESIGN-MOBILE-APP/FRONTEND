// Dashboard — navy greeting header + pastel attention tiles + recent requests. Role-aware:
// Design Head sees all requests; a Design Team member sees the work assigned to them. All figures
// are derived live from the existing /requests API (no hardcoded stats).
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { useApi } from '../hooks';
import { RequestsAPI } from '../api/endpoints';
import { Card, Loader, ErrorView, Badge, colors } from '../components/ui';
import { radius } from '../theme';
import { OPEN_STATUSES } from '../constants';

const asList = (d) => (Array.isArray(d) ? d : (d?.requests || d?.data || d?.items || []));

function Tile({ value, label, fg, bg, onPress }) {
  return (
    <TouchableOpacity activeOpacity={onPress ? 0.75 : 1} onPress={onPress} style={[styles.tile, { backgroundColor: bg }]}>
      <Text style={[styles.tileValue, { color: fg }]}>{value ?? 0}</Text>
      <Text style={[styles.tileLabel, { color: fg }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user, isHead } = useAuth();
  const insets = useSafeAreaInsets();
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => (isHead ? RequestsAPI.list() : RequestsAPI.mine()), [isHead]);
  const list = useMemo(() => asList(data), [data]);

  const counts = useMemo(() => {
    const c = { total: list.length, open: 0, inprogress: 0, pending: 0, approved: 0, revision: 0 };
    list.forEach((r) => {
      const s = String(r.status || '');
      if (OPEN_STATUSES.includes(s)) c.open += 1;
      if (/in progress/i.test(s)) c.inprogress += 1;
      if (/submitted for approval|resubmitted|pending/i.test(s)) c.pending += 1;
      if (/approved/i.test(s)) c.approved += 1;
      if (/changes requested|revision|rejected/i.test(s)) c.revision += 1;
    });
    return c;
  }, [list]);

  const Header = (
    <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.hRole}>{isHead ? 'Design Head' : 'Design Team'}</Text>
        <Text style={styles.hHi}>Hi, {String(user?.name || '').split(' ')[0] || 'there'}</Text>
      </View>
      <TouchableOpacity style={styles.bell} activeOpacity={0.8} onPress={() => navigation.navigate('Notifications')}>
        <Ionicons name="notifications-outline" size={20} color={colors.white} />
      </TouchableOpacity>
    </View>
  );

  if (loading && !data) return <View style={styles.fill}>{Header}<Loader label="Loading dashboard…" /></View>;
  if (error && !data) return <View style={styles.fill}>{Header}<ErrorView error={error} onRetry={reload} /></View>;

  const recent = list.slice(0, 8);
  return (
    <View style={styles.fill}>
      {Header}
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={!!refreshing} onRefresh={refresh} tintColor={colors.accent} colors={[colors.accent]} />}>
        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.heroTitle}>{isHead ? 'Design requests' : 'My assigned work'}</Text>
            <Text style={styles.heroMeta}>{counts.total} total</Text>
          </View>
          <View style={[styles.row, { alignItems: 'flex-end', marginTop: 8 }]}>
            <Text style={styles.heroBig}>{counts.open}</Text>
            <Text style={styles.heroOf}>open · {counts.approved} approved</Text>
          </View>
        </Card>

        <Text style={styles.kicker}>NEEDS ATTENTION</Text>
        <View style={styles.tileRow}>
          <Tile value={counts.inprogress} label="In progress" fg={colors.blue} bg={colors.blueSoft} />
          <Tile value={counts.pending} label={isHead ? 'For approval' : 'Submitted'} fg={colors.amber} bg={colors.amberSoft} />
          <Tile value={counts.revision} label="Changes" fg={colors.red} bg={colors.redSoft} />
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.section}>{isHead ? 'Recent requests' : 'My tasks'}</Text>
          <TouchableOpacity onPress={() => navigation.navigate(isHead ? 'Requests' : 'Tasks')}><Text style={styles.viewAll}>View all</Text></TouchableOpacity>
        </View>
        {recent.length === 0 ? (
          <Card><Text style={styles.empty}>Nothing here yet.</Text></Card>
        ) : recent.map((r) => (
          <Card key={r.id || r._id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('RequestDetail', { id: r.id || r._id })}>
            <View style={styles.rowBetween}>
              <Text style={styles.reqName} numberOfLines={1}>{r.projectName || r.customerName || r.id}</Text>
              <Badge value={r.status} />
            </View>
            <Text style={styles.reqSub} numberOfLines={1}>{[r.id, r.projectType, r.requirement].filter(Boolean).join(' · ')}</Text>
            <View style={[styles.rowBetween, { marginTop: 8 }]}>
              <Text style={styles.reqMeta}><Ionicons name="person-outline" size={12} color={colors.muted} /> {r.assignedDesigner || 'Unassigned'}</Text>
              {r.priority ? <Badge value={r.priority} /> : null}
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  header: { backgroundColor: colors.navy, paddingHorizontal: 20, paddingBottom: 16, flexDirection: 'row', alignItems: 'flex-end' },
  hRole: { color: '#c7d2fe', fontSize: 12.5, fontWeight: '600' },
  hHi: { color: colors.white, fontSize: 22, fontWeight: '800', marginTop: 3 },
  bell: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  heroMeta: { fontSize: 12.5, color: colors.muted },
  heroBig: { fontSize: 34, fontWeight: '900', color: colors.navy, lineHeight: 38 },
  heroOf: { fontSize: 13.5, color: colors.muted, marginLeft: 8, marginBottom: 5 },
  kicker: { fontSize: 11, fontWeight: '800', color: colors.muted, letterSpacing: 0.8, marginTop: 18, marginBottom: 9 },
  tileRow: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 12 },
  tileValue: { fontSize: 24, fontWeight: '900' },
  tileLabel: { fontSize: 11.5, fontWeight: '700', marginTop: 3 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 10 },
  section: { fontSize: 15, fontWeight: '800', color: colors.navy },
  viewAll: { fontSize: 13.5, fontWeight: '800', color: colors.accent },
  reqName: { fontSize: 15, fontWeight: '800', color: colors.text, flex: 1, marginRight: 8 },
  reqSub: { fontSize: 12.5, color: colors.muted, marginTop: 4 },
  reqMeta: { fontSize: 12.5, color: colors.muted },
  empty: { color: colors.muted, textAlign: 'center', paddingVertical: 10 },
});
