// Login — Tesco Structures branded: full navy screen, logo, "Design App", then a white card with
// the role toggle, Email/Employee ID, Password and Log in. Authenticates against /api/auth/login
// (email + password); the returned user.role drives the app.
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { Button, colors } from '../components/ui';
import { radius, spacing } from '../theme';
import { ROLES } from '../constants';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [role, setRole] = useState('Design Head');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    setErr('');
    if (!email.trim() || !password) { setErr('Enter your email / employee ID and password.'); return; }
    setBusy(true);
    try { await login(email, password); }
    catch (e) { setErr(e.message || 'Could not sign in.'); }
    finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.navy }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xl, paddingTop: insets.top + 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <Image source={require('../../assets/logo-light.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.brandTitle}>Design App</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>I AM LOGGING IN AS</Text>
          <View style={styles.roleRow}>
            {ROLES.map((r) => (
              <TouchableOpacity key={r} onPress={() => setRole(r)} style={[styles.role, role === r && styles.roleOn]}>
                <Ionicons name={r === 'Design Head' ? 'shield-checkmark-outline' : 'color-palette-outline'} size={16} color={role === r ? colors.white : colors.accentDark} />
                <Text style={[styles.roleText, role === r && { color: colors.white }]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>EMAIL / EMPLOYEE ID</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="name@company.com" placeholderTextColor={colors.faint} autoCapitalize="none" keyboardType="email-address" />

          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.pwWrap}>
            <TextInput style={styles.pwInput} value={password} onChangeText={setPassword} placeholder="Enter password" placeholderTextColor={colors.faint} secureTextEntry={!show} autoCapitalize="none" />
            <TouchableOpacity onPress={() => setShow((v) => !v)}><Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} /></TouchableOpacity>
          </View>

          {err ? <Text style={styles.err}>{err}</Text> : null}
          <Button title="Log in" icon="log-in-outline" onPress={submit} loading={busy} style={{ marginTop: 16 }} />
        </View>

        <Text style={styles.foot}>Use the same login as the web Design Portal.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', marginBottom: 26 },
  logo: { width: 250, height: 62, marginBottom: 10 },
  brandTitle: { color: colors.white, fontSize: 30, fontWeight: '900', marginTop: 4, letterSpacing: 0.5 },
  card: { backgroundColor: colors.card, borderRadius: 18, padding: 22 },
  label: { fontSize: 11.5, fontWeight: '800', color: colors.muted, marginBottom: 7, marginTop: 12, letterSpacing: 0.5 },
  roleRow: { flexDirection: 'row', gap: 10 },
  role: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 46, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  roleOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  roleText: { fontSize: 13.5, fontWeight: '700', color: colors.accentDark },
  input: { height: 48, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 14, fontSize: 15, color: colors.text, backgroundColor: colors.card },
  pwWrap: { flexDirection: 'row', alignItems: 'center', height: 48, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 14, backgroundColor: colors.card },
  pwInput: { flex: 1, fontSize: 15, color: colors.text },
  err: { color: colors.red, fontSize: 13, marginTop: 12, fontWeight: '600' },
  foot: { color: '#a5b4fc', fontSize: 12, textAlign: 'center', marginTop: 22 },
});
