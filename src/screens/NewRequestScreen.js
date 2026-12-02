// New Design Request (Design Head) — same fields & options as the web app's create form.
// Submits to the existing POST /api/requests; the backend generates the REQ id.
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RequestsAPI } from '../api/endpoints';
import { Card, Button, Field, Input, Chips, colors } from '../components/ui';
import { REQUEST_FROM, PROJECT_TYPES, DESIGN_TYPES, PRIORITIES } from '../constants';

export default function NewRequestScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [requestFrom, setRequestFrom] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectType, setProjectType] = useState('PEB');
  const [requirement, setRequirement] = useState('2D + 3D');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [service, setService] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    setErr('');
    if (!requestFrom) { setErr('Select where the request is from.'); return; }
    if (!projectName.trim() && !customerName.trim()) { setErr('Enter a project or customer name.'); return; }
    setBusy(true);
    try {
      await RequestsAPI.create({
        requestFrom, customerName: customerName.trim(), projectName: projectName.trim(),
        projectType, requirement, priority, dueDate: dueDate.trim(), service: service.trim(),
      });
      Alert.alert('Request created', 'The design request was created.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) { setErr(e.message || 'Could not create the request.'); }
    finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 + insets.bottom }}>
        <Card>
          <Field label="Request From" required><Chips options={REQUEST_FROM} value={requestFrom} onToggle={setRequestFrom} /></Field>
          <Field label="Customer Name"><Input value={customerName} onChangeText={setCustomerName} placeholder="Client / customer" /></Field>
          <Field label="Project Name"><Input value={projectName} onChangeText={setProjectName} placeholder="e.g. Sree Brindaavan PEB" /></Field>
          <Field label="Project Type"><Chips options={PROJECT_TYPES} value={projectType} onToggle={setProjectType} /></Field>
          <Field label="Design Type"><Chips options={DESIGN_TYPES} value={requirement} onToggle={setRequirement} /></Field>
          <Field label="Priority"><Chips options={PRIORITIES} value={priority} onToggle={setPriority} /></Field>
          <Field label="Due Date"><Input value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" /></Field>
          <Field label="Service / notes"><Input value={service} onChangeText={setService} placeholder="Any extra detail for the design team" multiline /></Field>
        </Card>
        {err ? <Text style={styles.err}>{err}</Text> : null}
        <Button title="Create request" icon="add-circle" onPress={submit} loading={busy} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  err: { color: colors.red, fontSize: 13, marginTop: 12, fontWeight: '600' },
});
