import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';
import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';

type PrayerGroupItem = {
  id: string;
  title: string;
  schedule: string;
  host: string;
  link: string;
  description: string;
};

const INITIAL_GROUPS: PrayerGroupItem[] = [
  {
    id: 'grp-1',
    title: 'Midweek Intercessory Prayer',
    schedule: 'Wednesday · 6:00 AM - 7:00 AM',
    host: 'Elder Samuel Adams',
    link: 'https://zoom.us/mock-faithconnect-intercessory',
    description: 'Early morning gathering focused on community needs, sick members, and local missions.',
  },
  {
    id: 'grp-2',
    title: 'Women’s Devotional Fellowship',
    schedule: 'Thursday · 10:00 AM - 11:30 AM',
    host: 'Sister Evelyn Vance',
    link: 'https://meet.google.com/mock-fc-women-devotion',
    description: 'Weekly scriptures study, sharing personal prayer requests, and sisterhood support.',
  },
  {
    id: 'grp-3',
    title: 'Men’s Ministry Prayer Circle',
    schedule: 'Saturday · 7:30 AM - 8:30 AM',
    host: 'Brother Mark Collins',
    link: 'https://zoom.us/mock-faithconnect-mens',
    description: 'Fellowship breakfast prayer circle focusing on spiritual leadership, family, and mentorship.',
  },
];

const DAILY_VERSE = {
  reference: 'Matthew 18:20',
  verse: '"For where two or three gather in my name, there am I with them."',
  devotional: 'Today’s Reminder: Christian fellowship is powerful. When we join together in unity and prayer, the presence of Christ is active and moving among us. Take a moment to reach out and pray with someone today.',
};

const PrayerMeetingsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { currentAccount } = useAuth();

  const [groups, setGroups] = useState<PrayerGroupItem[]>(INITIAL_GROUPS);
  const [formVisible, setFormVisible] = useState(false);

  // Form States for adding a new prayer group
  const [groupTitle, setGroupTitle] = useState('');
  const [groupSchedule, setGroupSchedule] = useState('');
  const [groupHost, setGroupHost] = useState('');
  const [groupLink, setGroupLink] = useState('');
  const [groupDesc, setGroupDesc] = useState('');

  const isRepresentative = currentAccount?.role === 'representative' || currentAccount?.role === 'admin';

  const handleJoinMeeting = (item: PrayerGroupItem) => {
    Alert.alert(
      'Join Meeting',
      `Would you like to open the meeting link for ${item.title}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Open Link', 
          onPress: () => {
            Linking.openURL(item.link).catch(() => {
              Alert.alert('Simulated Meeting', 'Opening simulated digital meeting room...');
            });
          } 
        }
      ]
    );
  };

  const handleAddGroup = () => {
    if (!groupTitle.trim() || !groupSchedule.trim() || !groupHost.trim()) {
      Alert.alert('Missing Fields', 'Title, Schedule, and Host are required.');
      return;
    }

    const newGroup: PrayerGroupItem = {
      id: `grp-${Date.now()}`,
      title: groupTitle.trim(),
      schedule: groupSchedule.trim(),
      host: groupHost.trim(),
      link: groupLink.trim() || 'https://meet.google.com/mock-general',
      description: groupDesc.trim() || 'A weekly branch prayer gathering.',
    };

    setGroups(prev => [...prev, newGroup]);
    setGroupTitle('');
    setGroupSchedule('');
    setGroupHost('');
    setGroupLink('');
    setGroupDesc('');
    setFormVisible(false);

    Alert.alert('Group Created', 'New prayer group meeting has been scheduled.');
  };

  const handleShareVerse = () => {
    Alert.alert('Verse Shared', 'The daily verse has been copied to your clipboard to share with friends!');
  };

  const renderGroupItem = ({ item }: { item: PrayerGroupItem }) => {
    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleCol}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
            <Text style={[styles.cardSchedule, { color: theme.primary }]}>{item.schedule}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.joinBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.88 : 1 }]}
            onPress={() => handleJoinMeeting(item)}
          >
            <Icon name="video-outline" size={16} color="#FFF" style={{ marginRight: 4 }} />
            <Text style={styles.joinBtnText}>Join</Text>
          </Pressable>
        </View>

        <Text style={[styles.cardDesc, { color: theme.muted }]}>{item.description}</Text>

        <View style={[styles.cardFooter, { borderColor: theme.border }]}>
          <Text style={[styles.cardHostText, { color: theme.muted }]}>
            Hosted by: <Text style={{ color: theme.text, fontWeight: '800' }}>{item.host}</Text>
          </Text>
        </View>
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
          <Text style={[styles.kicker, { color: theme.primary }]}>PRAYER HUB</Text>
          <Text style={[styles.title, { color: theme.text }]}>Prayer Meetings</Text>
        </View>
        <View style={[styles.headerIconWrap, { backgroundColor: theme.primarySoft }]}>
          <Icon name="hands-pray" size={20} color={theme.primary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Verse of the Day */}
        <View style={[styles.verseCard, { backgroundColor: theme.violet }]}>
          <View style={styles.verseHeader}>
            <Text style={styles.verseBadge}>SCRIPTURE OF THE DAY</Text>
            <Pressable style={styles.shareVerseBtn} onPress={handleShareVerse}>
              <Icon name="share-variant-outline" size={16} color="#FFF" />
            </Pressable>
          </View>
          <Text style={styles.verseText}>{DAILY_VERSE.verse}</Text>
          <Text style={styles.verseRef}>— {DAILY_VERSE.reference}</Text>
          <Text style={styles.devotionalText}>{DAILY_VERSE.devotional}</Text>
        </View>

        {/* Prayer Groups Section */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Active Prayer Groups</Text>

        <FlatList
          data={groups}
          keyExtractor={(item) => item.id}
          renderItem={renderGroupItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />

      </ScrollView>

      {/* Representative FAB to add a new group */}
      {isRepresentative && (
        <Pressable
          style={({ pressed }) => [styles.fab, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
          onPress={() => setFormVisible(true)}
        >
          <Icon name="plus" size={24} color="#FFF" />
        </Pressable>
      )}

      {/* CREATE PRAYER GROUP MODAL */}
      <Modal
        visible={formVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFormVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.sheetContainer, { backgroundColor: theme.card }]}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Schedule a Prayer Group</Text>
              <Pressable style={styles.sheetCloseBtn} onPress={() => setFormVisible(false)}>
                <Icon name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.sheetScroll} keyboardShouldPersistTaps="handled">
              
              <Text style={[styles.fieldLabel, { color: theme.muted }]}>GROUP NAME</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Young Couples Prayer Circle"
                placeholderTextColor={theme.muted}
                value={groupTitle}
                onChangeText={setGroupTitle}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>SCHEDULE & TIME</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Tuesday · 8:00 PM - 9:00 PM"
                placeholderTextColor={theme.muted}
                value={groupSchedule}
                onChangeText={setGroupSchedule}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>GROUP HOST / ELDER</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Brother Thomas"
                placeholderTextColor={theme.muted}
                value={groupHost}
                onChangeText={setGroupHost}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>MEETING ROOM LINK (ZOOM/MEET)</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. https://zoom.us/j/..."
                placeholderTextColor={theme.muted}
                value={groupLink}
                onChangeText={setGroupLink}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>GROUP PURPOSE / DESCRIPTION</Text>
              <TextInput
                style={[styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="A brief description of who this group is for and what you pray for."
                placeholderTextColor={theme.muted}
                multiline
                numberOfLines={3}
                value={groupDesc}
                onChangeText={setGroupDesc}
              />

              <Pressable
                style={({ pressed }) => [styles.submitBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
                onPress={handleAddGroup}
              >
                <Icon name="checkbox-marked-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.submitBtnText}>Create Group</Text>
              </Pressable>

            </ScrollView>
          </View>
        </View>
      </Modal>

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
  headerIconWrap: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 80, paddingTop: 10 },

  verseCard: {
    borderRadius: 24, padding: 20, marginBottom: 24,
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 16, elevation: 4,
  },
  verseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  verseBadge: { color: 'rgba(255,255,255,0.7)', fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  shareVerseBtn: { padding: 4 },
  verseText: { color: '#FFF', fontSize: 16, fontWeight: '900', fontStyle: 'italic', lineHeight: 22 },
  verseRef: { color: '#FFF', fontSize: 12, fontWeight: '800', textAlign: 'right', marginTop: 6, marginBottom: 10 },
  devotionalText: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '600', lineHeight: 17, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.15)', paddingTop: 12 },

  sectionTitle: { fontSize: 16, fontWeight: '900', letterSpacing: -0.3, marginBottom: 14 },

  card: { borderRadius: 22, borderWidth: 1, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  cardTitleCol: { flex: 1, marginRight: 12 },
  cardTitle: { fontSize: 14, fontWeight: '900', marginBottom: 2 },
  cardSchedule: { fontSize: 11, fontWeight: '800' },
  joinBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  joinBtnText: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  cardDesc: { fontSize: 12, fontWeight: '600', lineHeight: 18, marginBottom: 10 },
  cardFooter: { borderTopWidth: 1, paddingTop: 10 },
  cardHostText: { fontSize: 10, fontWeight: '700' },

  fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },

  // Sheet Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheetContainer: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '85%' },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'center', marginVertical: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  sheetTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  sheetCloseBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  sheetScroll: { paddingHorizontal: 20, paddingBottom: 40 },

  fieldLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 8 },
  input: { height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 13, fontWeight: '600' },
  textArea: { height: 80, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, fontWeight: '600', textAlignVertical: 'top' },
  submitBtn: { height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
});

export default PrayerMeetingsScreen;
