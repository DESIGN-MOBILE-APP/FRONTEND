// Design Request detail — full info + the real approval/assignment workflow from the web app.
// Head: assign a designer, approve, request changes, reject. Team: mark In Progress, submit for
// approval. Both: comments & attachments. Everything posts to the existing /api/requests/:id/* .
import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../auth/AuthContext';
import { useApi } from '../hooks';
import { RequestsAPI, DesignersAPI } from '../api/endpoints';
import { downloadAndOpenFile } from '../api/client';
import { Card, Loader, ErrorView, Badge, Button, KeyVal, SectionTitle, RefreshScroll, colors } from '../components/ui';
import { radius } from '../theme';

export default function RequestDetailScreen({ route, navigation }) {
  const { id } = route.params || {};
  const { isHead, user } = useAuth();
  const { data, loading, error, refreshing, refresh, reload } = useApi(() => RequestsAPI.get(id), [id]);
  const [comment, setComment] = useState('');
  const [reason, setReason] = useState('');
  const [panel, setPanel] = useState('');   // '', 'reject', 'changes', 'assign'
  const [designers, setDesigners] = useState([]);
  const [busy, setBusy] = useState(false);

  const r = useMemo(() => (data?.request || data?.data || data || {}), [data]);
  useLayoutEffect(() => { navigation.setOptions({ title: r.id || 'Request' }); }, [navigation, r.id]);
  useEffect(() => { if (isHead) DesignersAPI.list().then((d) => setDesigners(Array.isArray(d) ? d : (d?.designers || d?.data || []))).catch(() => {}); }, [isHead]);

  const act = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); setPanel(''); setReason(''); reload(); if (okMsg) Alert.alert('Done', okMsg); }
    catch (e) { Alert.alert('Could not complete', e.message || ''); }
    finally { setBusy(false); }
  };
  const addComment = async () => {
    if (!comment.trim()) return;
    setBusy(true);
    try { await RequestsAPI.addComment(id, comment.trim()); setComment(''); reload(); }
    catch (e) { Alert.alert('Could not send', e.message || ''); } finally { setBusy(false); }
  };
  const openFile = async (f) => {
    try { await downloadAndOpenFile(f.fileId, f.name || f.fileName); }
    catch (e) { Alert.alert('Could not open the file', e.message || 'Please try again.'); }
  };

  if (loading && !data) return <View style={styles.fill}><Loader label="Loading request…" /></View>;
  if (error && !data) return <View style={styles.fill}><ErrorView error={error} onRetry={reload} /></View>;

  const comments = Array.isArray(r.comments) ? r.comments : [];
  const history = Array.isArray(r.history) ? r.history : [];
  const atts = Array.isArray(r.attachments) ? r.attachments : [];
  const approved = Array.isArray(r.approvedFiles) ? r.approvedFiles : [];
  const status = String(r.status || '');
  const mine = r.assignedUserId && (r.assignedUserId === (user?.id || user?._id));
  const forApproval = /submitted for approval|resubmitted|pending review/i.test(status);

  return (
    <RefreshScroll refreshing={refreshing} onRefresh={refresh}>
      <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.accent }}>
        <View style={styles.badgeRow}>
          {r.projectType ? <View style={styles.typeTag}><Text style={styles.typeTagText}>{r.projectType}</Text></View> : null}
          {r.status ? <Badge value={r.status} /> : null}
          {r.priority ? <Badge value={r.priority} /> : null}
        </View>
        <Text style={styles.name}>{r.projectName || r.customerName || r.id}</Text>
        <Text style={styles.sub}>{[r.id, r.customerName].filter(Boolean).join(' · ')}</Text>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <SectionTitle>Details</SectionTitle>
        <KeyVal label="Request from" value={r.requestFrom} />
        <KeyVal label="Design type" value={r.requirement} />
        <KeyVal label="Priority" value={r.priority} />
        <KeyVal label="Assigned to" value={r.assignedDesigner} />
        <KeyVal label="Due date" value={r.dueDate} />
        <KeyVal label="Requested by" value={r.requestedBy || r.requestedByUser} />
        {r.location ? <KeyVal label="Location" value={r.location} /> : null}
        {r.service ? <KeyVal label="Service / notes" value={r.service} /> : null}
      </Card>

      {atts.length ? (
        <Card style={{ marginTop: 14 }}>
          <SectionTitle>Requirement attachments</SectionTitle>
          {atts.map((f, i) => (
            <TouchableOpacity key={f.fileId || i} style={styles.fileRow} onPress={() => openFile(f)}>
              <View style={styles.fileIc}><Ionicons name="document-text-outline" size={17} color={colors.accentDark} /></View>
              <Text style={styles.fileName} numberOfLines={1}>{f.name || 'File'}</Text>
              <Ionicons name="open-outline" size={16} color={colors.accent} />
            </TouchableOpacity>
          ))}
        </Card>
      ) : null}

      {approved.length ? (
        <Card style={{ marginTop: 14 }}>
          <SectionTitle>Approved design files</SectionTitle>
          {approved.map((f, i) => (
            <TouchableOpacity key={f.fileId || i} style={styles.fileRow} onPress={() => openFile(f)}>
              <View style={[styles.fileIc, { backgroundColor: colors.greenSoft }]}><Ionicons name="checkmark-circle-outline" size={17} color={colors.green} /></View>
              <Text style={styles.fileName} numberOfLines={1}>{f.name || 'Design file'}</Text>
              <Ionicons name="open-outline" size={16} color={colors.accent} />
            </TouchableOpacity>
          ))}
        </Card>
      ) : null}

      {/* Role actions */}
      <Card style={{ marginTop: 14 }}>
        <SectionTitle>Actions</SectionTitle>
        {isHead ? (
          <View style={{ gap: 10 }}>
            <Button title="Assign / reassign designer" variant="light" icon="person-add-outline" onPress={() => setPanel(panel === 'assign' ? '' : 'assign')} />
            {panel === 'assign' ? (
              <View style={styles.panel}>
                {designers.length === 0 ? <Text style={styles.muted}>No designers found.</Text> : designers.map((d) => (
                  <TouchableOpacity key={d._id || d.id} style={styles.pick} disabled={busy}
                    onPress={() => act(() => RequestsAPI.directAssign(id, { assignedDesigner: d.name, assignedUserId: d.userId || d._id || d.id, designerId: d.id || d._id }), 'Designer assigned.')}>
                    <Text style={styles.pickName}>{d.name}</Text>
                    {d.designation ? <Text style={styles.pickRole}>{d.designation}</Text> : null}
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
            {forApproval ? (
              <>
                <Button title="Approve" variant="success" icon="checkmark-circle-outline" loading={busy} onPress={() => act(() => RequestsAPI.approve(id, {}), 'Request approved.')} />
                <Button title="Request changes" variant="outline" icon="create-outline" onPress={() => setPanel(panel === 'changes' ? '' : 'changes')} />
                <Button title="Reject" variant="danger" icon="close-circle-outline" onPress={() => setPanel(panel === 'reject' ? '' : 'reject')} />
              </>
            ) : null}
            {(panel === 'reject' || panel === 'changes') ? (
              <View style={styles.panel}>
                <TextInput style={styles.reasonInput} value={reason} onChangeText={setReason} placeholder={panel === 'reject' ? 'Reason for rejection' : 'What changes are needed?'} placeholderTextColor={colors.faint} multiline />
                <Button title={panel === 'reject' ? 'Confirm reject' : 'Send change request'} small loading={busy} disabled={!reason.trim()}
                  onPress={() => panel === 'reject'
                    ? act(() => RequestsAPI.reject(id, { reason: reason.trim(), rejectionReason: reason.trim() }), 'Request rejected.')
                    : act(() => RequestsAPI.requestChanges(id, { remarks: reason.trim(), changeRemarks: reason.trim() }), 'Changes requested.')} style={{ marginTop: 10 }} />
              </View>
            ) : null}
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {/(new|assigned)/i.test(status) ? <Button title="Mark In Progress" variant="light" icon="play-outline" loading={busy} onPress={() => act(() => RequestsAPI.setStatus(id, 'In Progress'), 'Marked in progress.')} /> : null}
            <Button title="Submit for approval" icon="cloud-upload-outline" loading={busy} onPress={() => act(() => RequestsAPI.submit(id, {}), 'Submitted for approval.')} />
          </View>
        )}
      </Card>

      {/* Comments */}
      <Card style={{ marginTop: 14 }}>
        <SectionTitle>Comments</SectionTitle>
        {comments.length === 0 ? <Text style={styles.muted}>No comments yet.</Text> : comments.map((c, i) => (
          <View key={i} style={styles.comment}>
            <Text style={styles.cHead}><Text style={styles.cName}>{c.sender || 'User'}</Text>{c.role ? `  ·  ${c.role}` : ''}  <Text style={styles.cTime}>{c.time || ''}</Text></Text>
            <Text style={styles.cText}>{c.text}</Text>
          </View>
        ))}
        <View style={styles.replyRow}>
          <TextInput style={styles.reply} value={comment} onChangeText={setComment} placeholder="Add a comment…" placeholderTextColor={colors.muted} multiline />
          <TouchableOpacity style={[styles.sendBtn, (!comment.trim() || busy) && { opacity: 0.5 }]} disabled={!comment.trim() || busy} onPress={addComment}><Ionicons name="send" size={16} color={colors.white} /></TouchableOpacity>
        </View>
      </Card>

      {/* Timeline */}
      {history.length ? (
        <Card style={{ marginTop: 14, marginBottom: 10 }}>
          <SectionTitle>Timeline</SectionTitle>
          {history.map((h, i) => (
            <View key={i} style={styles.histRow}>
              <View style={styles.histDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.histTitle}>{h.title}</Text>
                {h.desc ? <Text style={styles.histDesc}>{h.desc}</Text> : null}
                {h.time ? <Text style={styles.histTime}>{h.time}</Text> : null}
              </View>
            </View>
          ))}
        </Card>
      ) : null}
    </RefreshScroll>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 8 },
  typeTag: { backgroundColor: colors.accentLight, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  typeTagText: { fontSize: 11, fontWeight: '800', color: colors.accentDark },
  name: { fontSize: 18, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 4 },
  muted: { color: colors.muted, fontSize: 13 },
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  fileIc: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  fileName: { flex: 1, fontSize: 13, color: colors.text, fontWeight: '600' },
  panel: { backgroundColor: colors.sunk, borderRadius: radius.md, padding: 12 },
  pick: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.lineSoft },
  pickName: { fontSize: 14, fontWeight: '700', color: colors.text },
  pickRole: { fontSize: 12, color: colors.muted, marginTop: 2 },
  reasonInput: { minHeight: 70, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, padding: 11, fontSize: 14, color: colors.text, backgroundColor: colors.card, textAlignVertical: 'top' },
  comment: { backgroundColor: colors.sunk, borderRadius: radius.sm, padding: 11, marginTop: 9 },
  cHead: { marginBottom: 3 },
  cName: { fontSize: 13, fontWeight: '800', color: colors.text },
  cTime: { fontSize: 11, color: colors.muted },
  cText: { fontSize: 13.5, color: colors.text, lineHeight: 19 },
  replyRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 12 },
  reply: { flex: 1, minHeight: 42, maxHeight: 110, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: colors.text, backgroundColor: colors.card },
  sendBtn: { width: 42, height: 42, borderRadius: radius.md, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  histRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 10 },
  histDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.accent, marginTop: 5 },
  histTitle: { fontSize: 13.5, fontWeight: '700', color: colors.text },
  histDesc: { fontSize: 12.5, color: colors.text2, marginTop: 2, lineHeight: 18 },
  histTime: { fontSize: 11.5, color: colors.muted, marginTop: 2 },
});
