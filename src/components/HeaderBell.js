// Header notification bell — shows an unread dot and opens the Notifications screen.
import React, { useState, useCallback } from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { NotificationsAPI } from '../api/endpoints';
import { colors } from '../theme';

export default function HeaderBell() {
  const navigation = useNavigation();
  const [unread, setUnread] = useState(0);
  useFocusEffect(useCallback(() => {
    let on = true;
    NotificationsAPI.list().then((d) => {
      const list = Array.isArray(d) ? d : (d?.notifications || d?.items || []);
      if (on) setUnread(list.filter((n) => !n.read && !n.isRead).length);
    }).catch(() => {});
    return () => { on = false; };
  }, []));
  return (
    <TouchableOpacity style={styles.wrap} onPress={() => navigation.navigate('Notifications')} activeOpacity={0.8}>
      <Ionicons name="notifications-outline" size={22} color={colors.white} />
      {unread > 0 ? <View style={styles.dot} /> : null}
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  wrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  dot: { position: 'absolute', top: 9, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: '#f87171', borderWidth: 1.5, borderColor: colors.navy },
});
