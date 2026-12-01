// Notifications — live list from /api/notifications. Tap to mark read; "Mark all read" clears.
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../hooks';
import { NotificationsAPI } from '../api/endpoints';
import { Card, Loader, ErrorView, EmptyState, RefreshScroll, colors } from '../components/ui';

const asList = (d) => (Array.isArray(d) ? d : (d?.notifications || d?.items || d?.data || []));

export default function NotificationsScreen() {
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => NotificationsAPI.list(), []);
  const list = asList(data);

  const markAll = async () => { try { await NotificationsAPI.markAllRead(); reload(); } catch {} };
  const tap = async (n) => { if (!(n.read || n.isRead) && (n._id || n.id)) { try { await NotificationsAPI.setRead(n._id || n.id); reload(); } catch {} } };

  if (loading && !data) return <View style={styles.fill}><Loader label="Loading notifications…" /></View>;
  if (error && !data) return <View style={styles.fill}><ErrorView error={error} onRetry={reload} /></View>;

  const unread = list.filter((n) => !n.read && !n.isRead).length;
  return (
    <View style={styles.fill}>
      {unread > 0 ? (
        <TouchableOpacity style={styles.markAll} onPress={markAll}><Ionicons name="checkmark-done-outline" size={16} color={colors.accent} /><Text style={styles.markAllText}>Mark all read ({unread})</Text></TouchableOpacity>
      ) : null}
      <RefreshScroll refreshing={refreshing} onRefresh={refresh}>
        {list.length === 0 ? (
          <EmptyState icon="notifications-outline" title="No notifications" subtitle="You're all caught up." />
        ) : list.map((n, i) => {
          const read = n.read || n.isRead;
          return (
            <Card key={n._id || n.id || i} style={[styles.card, !read && styles.cardUnread]} onPress={() => tap(n)}>
              <View style={styles.row}>
                {!read ? <View style={styles.dot} /> : <View style={{ width: 8 }} />}
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={2}>{n.title || n.message || 'Notification'}</Text>
                  {n.title && n.message ? <Text style={styles.msg} numberOfLines={3}>{n.message}</Text> : null}
                  {n.time || n.createdAt ? <Text style={styles.time}>{n.time || String(n.createdAt).slice(0, 16).replace('T', ' ')}</Text> : null}
                </View>
              </View>
            </Card>
          );
        })}
      </RefreshScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  markAll: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', paddingHorizontal: 16, paddingTop: 12 },
  markAllText: { color: colors.accent, fontWeight: '700', fontSize: 13 },
  card: { marginBottom: 10 },
  cardUnread: { borderColor: colors.accent, borderWidth: 1 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent, marginTop: 6 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  msg: { fontSize: 13, color: colors.muted, marginTop: 3, lineHeight: 18 },
  time: { fontSize: 11.5, color: colors.faint, marginTop: 5 },
});
