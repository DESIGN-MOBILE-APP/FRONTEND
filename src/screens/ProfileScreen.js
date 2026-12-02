// Profile / Account — view details, update name, change password, log out. Uses /api/auth/me.
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { AuthAPI } from '../api/endpoints';
import { Card, Button, Field, Input, KeyVal, SectionTitle, colors } from '../components/ui';

export default function ProfileScreen() {
  const { user, isHead, logout, refreshUser } = useAuth();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(user?.name || '');
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);

  const saveName = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try { await AuthAPI.updateMe({ name: name.trim() }); await refreshUser(); Alert.alert('Saved', 'Your name was updated.'); }
    catch (e) { Alert.alert('Could not save', e.message || ''); } finally { setBusy(false); }
  };
  const changePw = async () => {
    if (!cur || next.length < 6) { Alert.alert('Check fields', 'Enter your current password and a new one (min 6 chars).'); return; }
    setBusy(true);
    try { await AuthAPI.changePassword({ currentPassword: cur, newPassword: next }); setCur(''); setNext(''); Alert.alert('Done', 'Password changed.'); }
    catch (e) { Alert.alert('Could not change', e.message || ''); } finally { setBusy(false); }
  };
  const confirmLogout = () => Alert.alert('Log out', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: logout }]);

  const initials = String(user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ padding: 16, paddingBottom: 40 + insets.bottom }}>
      <View style={styles.headCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name}</Text>
          <View style={styles.roleTag}><Ionicons name={isHead ? 'shield-checkmark' : 'color-palette'} size={12} color={colors.white} /><Text style={styles.roleTagText}>{isHead ? 'Design Head' : 'Design Team'}</Text></View>
        </View>
      </View>

      <Card style={{ marginTop: 16 }}>
        <SectionTitle>Account</SectionTitle>
        <KeyVal label="Email" value={user?.email} />
        {user?.username ? <KeyVal label="Username" value={user.username} /> : null}
        {user?.employeeId ? <KeyVal label="Employee ID" value={user.employeeId} /> : null}
        {user?.designation ? <KeyVal label="Designation" value={user.designation} /> : null}
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>Edit name</SectionTitle>
        <Field label="Full name"><Input value={name} onChangeText={setName} placeholder="Your name" /></Field>
        <Button title="Save name" small loading={busy} onPress={saveName} />
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>Change password</SectionTitle>
        <Field label="Current password"><Input value={cur} onChangeText={setCur} placeholder="Current password" secureTextEntry /></Field>
        <Field label="New password" hint="At least 6 characters"><Input value={next} onChangeText={setNext} placeholder="New password" secureTextEntry /></Field>
        <Button title="Update password" small variant="light" loading={busy} onPress={changePw} />
      </Card>

      <Button title="Log out" variant="danger" icon="log-out-outline" onPress={confirmLogout} style={{ marginTop: 18 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  headCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.navy, borderRadius: 18, padding: 18 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 18 },
  name: { fontSize: 18, fontWeight: '800', color: colors.white },
  roleTag: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 6 },
  roleTagText: { color: colors.white, fontWeight: '700', fontSize: 11.5 },
});
