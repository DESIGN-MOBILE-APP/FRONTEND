// More — account hub, role-aware. Head gets Design Team & Team Accounts management.
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { colors, radius } from '../theme';

export default function MoreScreen({ navigation }) {
  const { user, isHead, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const headItems = [
    { key: 'TeamAccounts', label: 'Team Accounts', icon: 'person-add-outline', desc: 'Create & manage logins' },
  ];
  const common = [
    { key: 'Notifications', label: 'Notifications', icon: 'notifications-outline', desc: 'Alerts & updates' },
    { key: 'Profile', label: 'My Account', icon: 'person-outline', desc: 'Profile, password & logout' },
  ];
  const items = isHead ? [...headItems, ...common] : common;
  const confirmLogout = () => Alert.alert('Log out', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: logout }]);
  const initials = String(user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ padding: 16, paddingBottom: 40 + insets.bottom }}>
      <View style={styles.headCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.hi}>{user?.name}</Text>
          <View style={styles.roleTag}><Ionicons name={isHead ? 'shield-checkmark' : 'color-palette'} size={12} color={colors.white} /><Text style={styles.roleTagText}>{isHead ? 'Design Head' : 'Design Team'}</Text></View>
        </View>
      </View>
      <View style={{ marginTop: 18 }}>
        {items.map((i) => (
          <TouchableOpacity key={i.key} style={styles.row} activeOpacity={0.7} onPress={() => navigation.navigate(i.key)}>
            <View style={styles.icon}><Ionicons name={i.icon} size={20} color={colors.accentDark} /></View>
            <View style={{ flex: 1 }}><Text style={styles.label}>{i.label}</Text><Text style={styles.desc}>{i.desc}</Text></View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.logout} onPress={confirmLogout}><Ionicons name="log-out-outline" size={18} color={colors.red} /><Text style={styles.logoutText}>Log out</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  headCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.navy, borderRadius: 18, padding: 18 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 18 },
  hi: { fontSize: 18, fontWeight: '800', color: colors.white },
  roleTag: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 6 },
  roleTagText: { color: colors.white, fontWeight: '700', fontSize: 11.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: radius.md, padding: 15, marginBottom: 10, borderWidth: 1, borderColor: colors.lineSoft },
  icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '800', color: colors.text },
  desc: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18, paddingVertical: 15, borderRadius: radius.md, borderWidth: 1, borderColor: '#fecaca', backgroundColor: colors.redSoft },
  logoutText: { color: colors.red, fontWeight: '800', fontSize: 15 },
});
