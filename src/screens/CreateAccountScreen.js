// Create Account (Design Head) — same fields & options as the web "Create account" form.
// Posts to /auth/users. Designation, Access Role and Account Status use the exact web options.
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthAPI } from '../api/endpoints';
import { Card, Button, Field, Input, Chips, colors } from '../components/ui';
import { DESIGNATIONS, ACCESS_ROLES, ACCOUNT_STATUS } from '../constants';

export default function CreateAccountScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [designation, setDesignation] = useState('');
  const [accessRole, setAccessRole] = useState('Design Team');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('Active');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    setErr('');
    if (!name.trim()) { setErr('Enter the full name.'); return; }
    if (!email.trim() && !username.trim()) { setErr('Enter an email or a username.'); return; }
    if (!password || password.length < 6) { setErr('Set a password (at least 6 characters).'); return; }
    setBusy(true);
    try {
      await AuthAPI.createUser({
        name: name.trim(), email: email.trim(), username: username.trim(), employeeId: employeeId.trim(),
        designation, role: accessRole === 'Design Head' ? 'design_head' : 'design_team',
        password, isActive: status === 'Active',
      });
      Alert.alert('Account created', `${name.trim()} can now log in.`, [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) { setErr(e.message || 'Could not create the account.'); }
    finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 + insets.bottom }}>
        <Card>
          <Field label="Full name" required><Input value={name} onChangeText={setName} placeholder="e.g. Yasar Arafath A" /></Field>
          <Field label="Email"><Input value={email} onChangeText={setEmail} placeholder="name@company.com" autoCapitalize="none" keyboardType="email-address" /></Field>
          <Field label="Username"><Input value={username} onChangeText={setUsername} placeholder="optional login username" autoCapitalize="none" /></Field>
          <Field label="Employee ID"><Input value={employeeId} onChangeText={setEmployeeId} placeholder="e.g. EMP-012" /></Field>
          <Field label="Designation"><Chips options={DESIGNATIONS} value={designation} onToggle={setDesignation} /></Field>
          <Field label="Access Role"><Chips options={ACCESS_ROLES} value={accessRole} onToggle={setAccessRole} /></Field>
          <Field label="Password" required hint="At least 6 characters"><Input value={password} onChangeText={setPassword} placeholder="Set a password" secureTextEntry /></Field>
          <Field label="Account Status"><Chips options={ACCOUNT_STATUS} value={status} onToggle={setStatus} /></Field>
        </Card>
        {err ? <Text style={styles.err}>{err}</Text> : null}
        <Button title="Create account" icon="person-add" onPress={submit} loading={busy} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  err: { color: colors.red, fontSize: 13, marginTop: 12, fontWeight: '600' },
});
