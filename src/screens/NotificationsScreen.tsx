import React, { useState, useMemo } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';
import { getTheme } from '../theme';
import BottomNavBar from '../components/BottomNavBar';

type NotificationItem = {
  id: string;
  type: 'donation' | 'announcement' | 'approval' | 'event';
  title: string;
  body: string;
  time: string;
  read: boolean;
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1',
    type: 'donation',
    title: 'Donation Received Successfully',
    body: 'Your contribution of ₹2,500 to the Building Fund has been processed. Transaction Ref: FC719462846.',
    time: '20 mins ago',
    read: false,
  },
  {
    id: 'not-2',
    type: 'announcement',
    title: 'New Announcement Posted',
    body: 'Pastor John posted: "Weekly Bible study shifting to Thursday online starting next week."',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'not-3',
    type: 'approval',
    title: 'Representative Request Approved',
    body: 'Congratulations! Your request to act as a Church Representative has been reviewed and approved.',
    time: 'Yesterday',
    read: true,
  },
  {
    id: 'not-4',
    type: 'event',
    title: 'Upcoming Event Reminder',
    body: 'Youth Fellowship Night starts tomorrow at 6:30 PM. See you at the fellowship hall!',
    time: '2 days ago',
    read: true,
  },
];

const NotificationsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<'All' | 'Unread'>('All');

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === 'Unread') {
      return notifications.filter(n => !n.read);
    }
    return notifications;
  }, [notifications, filter]);

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    Alert.alert('Success', 'All notifications marked as read.');
  };

  const getNotificationIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'donation': return { name: 'cash-multiple', color: theme.emerald };
      case 'announcement': return { name: 'bullhorn-outline', color: theme.sky };
      case 'approval': return { name: 'shield-check-outline', color: theme.violet };
      case 'event': return { name: 'calendar-clock-outline', color: theme.coral };
    }
  };

  const renderNotificationItem = ({ item }: { item: NotificationItem }) => {
    const { name, color } = getNotificationIcon(item.type);
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            opacity: item.read ? 0.75 : 1
          }
        ]}
      >
        <Pressable
          style={styles.cardMain}
          onPress={() => handleMarkAsRead(item.id)}
        >
          <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
            <Icon name={name} size={20} color={color} />
          </View>
          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text style={[styles.cardTitle, { color: theme.text, fontWeight: item.read ? '700' : '900' }]}>
                {item.title}
              </Text>
              {!item.read && <View style={[styles.unreadDot, { backgroundColor: theme.primary }]} />}
            </View>
            <Text style={[styles.cardBody, { color: theme.muted }]}>{item.body}</Text>
            <Text style={[styles.timeText, { color: theme.muted }]}>{item.time}</Text>
          </View>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.6 : 1 }]}
          onPress={() => handleDeleteNotification(item.id)}
        >
          <Icon name="delete-outline" size={18} color={theme.coral} />
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={22} color={theme.text} />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.kicker, { color: theme.primary }]}>INBOX ({unreadCount} NEW)</Text>
          <Text style={[styles.title, { color: theme.text }]}>Notifications</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.markAllReadBtn, { backgroundColor: theme.primarySoft, opacity: pressed ? 0.8 : 1 }]}
          onPress={handleMarkAllRead}
          disabled={unreadCount === 0}
        >
          <Icon name="check-all" size={18} color={theme.primary} />
        </Pressable>
      </View>

      {/* Filters */}
      <View style={styles.filterSection}>
        <Pressable
          style={[styles.filterTab, filter === 'All' && { borderBottomColor: theme.primary }]}
          onPress={() => setFilter('All')}
        >
          <Text style={[styles.filterTabText, { color: filter === 'All' ? theme.primary : theme.muted }]}>
            All Notifications
          </Text>
        </Pressable>
        <Pressable
          style={[styles.filterTab, filter === 'Unread' && { borderBottomColor: theme.primary }]}
          onPress={() => setFilter('Unread')}
        >
          <Text style={[styles.filterTabText, { color: filter === 'Unread' ? theme.primary : theme.muted }]}>
            Unread ({unreadCount})
          </Text>
        </Pressable>
      </View>

      {/* List */}
      <FlatList
        data={filteredNotifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotificationItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="bell-off-outline" size={44} color={theme.muted} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Inbox is empty</Text>
            <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
              All caught up! You will see alerts here when new events are posted.
            </Text>
          </View>
        }
      />
      <BottomNavBar activeTab="notifications" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  headerTitleContainer: { flex: 1 },
  kicker: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 2 },
  title: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  markAllReadBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  filterSection: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(128,128,128,0.1)', marginTop: 10 },
  filterTab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  filterTabText: { fontSize: 13, fontWeight: '800' },

  listContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 16 },
  card: { flexDirection: 'row', borderRadius: 20, borderWidth: 1, padding: 14, marginBottom: 12, alignItems: 'center' },
  cardMain: { flex: 1, flexDirection: 'row', alignItems: 'flex-start' },
  iconContainer: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 },
  textContainer: { flex: 1, marginRight: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 10 },
  cardTitle: { fontSize: 13, letterSpacing: -0.1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 6 },
  cardBody: { fontSize: 12, fontWeight: '600', lineHeight: 18, marginTop: 4 },
  timeText: { fontSize: 10, fontWeight: '700', marginTop: 6 },
  deleteBtn: { padding: 8, justifyContent: 'center', alignItems: 'center' },

  emptyContainer: { alignItems: 'center', padding: 40, marginTop: 20 },
  emptyTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  emptySubtitle: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18 },
});

export default NotificationsScreen;
