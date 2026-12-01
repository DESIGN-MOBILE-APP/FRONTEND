// Design Team (Design Head) — the designer roster from /designers, with designation and current
// workload. Tap a member to see the requests assigned to them.
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../hooks';
import { DesignersAPI } from '../api/endpoints';
import { Card, Loader, ErrorView, EmptyState, Badge, RefreshScroll, colors } from '../components/ui';

const asList = (d) => (Array.isArray(d) ? d : (d?.designers || d?.data || d?.items || []));

export default function DesignTeamScreen() {
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => DesignersAPI.list(), []);
  const list = asList(data);
  const [openId, setOpenId] = useState(null);
  const [reqs, setReqs] = useState({});

  const toggle = async (d) => {
    const id = d.id || d._id;   // the roster key the backend expects (e.g. "D01")
    if (openId === id) { setOpenId(null); return; }
    setOpenId(id);
    if (!reqs[id]) {
      try { const r = await DesignersAPI.requests(id); setReqs((m) => ({ ...m, [id]: (Array.isArray(r) ? r : (r?.requests || r?.data || [])) })); }
      catch (e) { Alert.alert('Could not load', e.message || ''); }
    }
  };

  if (loading && !data) return <View style={styles.fill}><Loader label="Loading team…" /></View>;
  if (error && !data) return <View style={styles.fill}><ErrorView error={error} onRetry={reload} /></View>;

  return (
    <View style={styles.fill}>
      <RefreshScroll refreshing={refreshing} onRefresh={refresh}>
        {list.length === 0 ? (
          <EmptyState icon="people-outline" title="No team members" subtitle="Designers added by the Design Head appear here." />
        ) : list.map((d) => {
          const id = d.id || d._id;
          const open = openId === id;
          const initials = d.avatar || String(d.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
          const dr = reqs[id] || [];
          return (
            <Card key={id} style={{ marginBottom: 11 }} onPress={() => toggle(d)}>
              <View style={styles.row}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{d.name}</Text>
                  {d.role ? <Text style={styles.sub}>{d.role}</Text> : null}
                  <View style={styles.metaRow}>
                    {d.availability ? <Badge value={d.availability} /> : null}
                    {d.status ? <Badge value={d.status} /> : null}
                    {(d.currentTasks != null) ? <Text style={styles.load}>{d.currentTasks} active</Text> : null}
                  </View>
                </View>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
              </View>
              {open ? (
                <View style={styles.panel}>
                  {dr.length === 0 ? <Text style={styles.empty}>No requests assigned.</Text> : dr.map((r) => (
                    <View key={r.id || r._id} style={styles.reqRow}>
                      <Text style={styles.reqName} numberOfLines={1}>{r.projectName || r.id}</Text>
                      <Badge value={r.status} />
                    </View>
                  ))}
                </View>
              ) : null}
            </Card>
          );
        })}
      </RefreshScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.accentDark, fontWeight: '800', fontSize: 15 },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  load: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  panel: { marginTop: 12, borderTopWidth: 1, borderTopColor: colors.lineSoft, paddingTop: 10, gap: 8 },
  reqRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  reqName: { flex: 1, fontSize: 13, color: colors.text, fontWeight: '600' },
  empty: { color: colors.muted, fontSize: 13, paddingVertical: 4 },
});
