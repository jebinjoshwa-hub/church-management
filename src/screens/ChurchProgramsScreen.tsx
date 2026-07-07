import React, { useState } from 'react';
import {
  Alert,
  FlatList,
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

type ProgramItem = {
  id: string;
  title: string;
  dayTime: string;
  leader: string;
  location: string;
  highlights: string[];
  reminderActive: boolean;
};

const INITIAL_PROGRAMS: ProgramItem[] = [
  {
    id: 'prog-1',
    title: 'Sunday Worship Service',
    dayTime: 'Sunday · 9:00 AM - 11:30 AM',
    leader: 'Pastor John & Worship Team',
    location: 'Main Sanctuary',
    highlights: ['Praise & Worship session', 'Sermon: Living by Faith', 'Communion fellowship'],
    reminderActive: true,
  },
  {
    id: 'prog-2',
    title: 'Midweek Bible Study',
    dayTime: 'Wednesday · 7:00 PM - 8:30 PM',
    leader: 'Associate Pastor David',
    location: 'Fellowship Hall / Zoom',
    highlights: ['Deep study of the Book of Romans', 'Group discussions', 'Q&A session'],
    reminderActive: false,
  },
  {
    id: 'prog-3',
    title: 'Youth Ministry Night',
    dayTime: 'Friday · 6:30 PM - 8:30 PM',
    leader: 'Youth Coordinator Sarah',
    location: 'Youth Center Gym',
    highlights: ['Icebreakers & Games', 'Youth-led worship', 'Discussion groups'],
    reminderActive: false,
  },
  {
    id: 'prog-4',
    title: 'Choir Rehearsal',
    dayTime: 'Saturday · 4:00 PM - 6:00 PM',
    leader: 'Music Director Samuel',
    location: 'Choir Loft',
    highlights: ['Sunday service prep', 'Vocal exercises', 'New song learning'],
    reminderActive: false,
  },
];

const ChurchProgramsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { currentAccount } = useAuth();

  const [programs, setPrograms] = useState<ProgramItem[]>(INITIAL_PROGRAMS);
  const [formVisible, setFormVisible] = useState(false);

  // Form States for adding a program (Representative-only tool)
  const [progTitle, setProgTitle] = useState('');
  const [progDayTime, setProgDayTime] = useState('');
  const [progLeader, setProgLeader] = useState('');
  const [progLocation, setProgLocation] = useState('');
  const [progHighlights, setProgHighlights] = useState('');

  const isRepresentative = currentAccount?.role === 'representative' || currentAccount?.role === 'admin';

  const handleToggleReminder = (id: string) => {
    setPrograms(prev => prev.map(p => {
      if (p.id === id) {
        const nextState = !p.reminderActive;
        Alert.alert(
          nextState ? 'Reminder Set' : 'Reminder Cleared',
          nextState 
            ? `You will receive push notifications for ${p.title}.`
            : `Cleared push notifications for ${p.title}.`
        );
        return { ...p, reminderActive: nextState };
      }
      return p;
    }));
  };

  const handleAddProgram = () => {
    if (!progTitle.trim() || !progDayTime.trim() || !progLeader.trim()) {
      Alert.alert('Missing Fields', 'Title, Time, and Leader are required.');
      return;
    }

    const newProg: ProgramItem = {
      id: `prog-${Date.now()}`,
      title: progTitle.trim(),
      dayTime: progDayTime.trim(),
      leader: progLeader.trim(),
      location: progLocation.trim() || 'Sanctuary Hall',
      highlights: progHighlights.trim() ? progHighlights.split('\n').filter(h => h.trim()) : ['Fellowship and community'],
      reminderActive: false,
    };

    setPrograms(prev => [...prev, newProg]);
    setProgTitle('');
    setProgDayTime('');
    setProgLeader('');
    setProgLocation('');
    setProgHighlights('');
    setFormVisible(false);

    Alert.alert('Program Added', 'New program scheduled successfully.');
  };

  const renderProgramItem = ({ item }: { item: ProgramItem }) => {
    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
          <Pressable
            style={styles.reminderBtn}
            onPress={() => handleToggleReminder(item.id)}
          >
            <Icon 
              name={item.reminderActive ? 'bell-ring' : 'bell-outline'} 
              size={20} 
              color={item.reminderActive ? theme.primary : theme.muted} 
            />
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <Icon name="clock-outline" size={14} color={theme.muted} style={{ marginRight: 6 }} />
          <Text style={[styles.metaText, { color: theme.muted }]}>{item.dayTime}</Text>
        </View>

        <View style={styles.metaRow}>
          <Icon name="account-outline" size={14} color={theme.muted} style={{ marginRight: 6 }} />
          <Text style={[styles.metaText, { color: theme.muted }]}>Led by: {item.leader}</Text>
        </View>

        <View style={styles.metaRow}>
          <Icon name="map-marker-outline" size={14} color={theme.muted} style={{ marginRight: 6 }} />
          <Text style={[styles.metaText, { color: theme.muted }]}>{item.location}</Text>
        </View>

        <View style={[styles.highlightContainer, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
          <Text style={[styles.highlightHeading, { color: theme.text }]}>Service Highlights:</Text>
          {item.highlights.map((h, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={[styles.bulletPoint, { backgroundColor: theme.primary }]} />
              <Text style={[styles.bulletText, { color: theme.text }]}>{h}</Text>
            </View>
          ))}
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
          <Text style={[styles.kicker, { color: theme.primary }]}>BRANCH SCHEDULER</Text>
          <Text style={[styles.title, { color: theme.text }]}>Church Programs</Text>
        </View>
        <View style={[styles.headerIconWrap, { backgroundColor: theme.primarySoft }]}>
          <Icon name="script-text-outline" size={20} color={theme.primary} />
        </View>
      </View>

      {/* Program list */}
      <FlatList
        data={programs}
        keyExtractor={(item) => item.id}
        renderItem={renderProgramItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Representative-only Add button */}
      {isRepresentative && (
        <Pressable
          style={({ pressed }) => [styles.fab, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
          onPress={() => setFormVisible(true)}
        >
          <Icon name="plus" size={24} color="#FFF" />
        </Pressable>
      )}

      {/* CREATE PROGRAM MODAL */}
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
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Schedule a New Program</Text>
              <Pressable style={styles.sheetCloseBtn} onPress={() => setFormVisible(false)}>
                <Icon name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.sheetScroll} keyboardShouldPersistTaps="handled">
              
              <Text style={[styles.fieldLabel, { color: theme.muted }]}>PROGRAM TITLE</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Sunday Choir Session"
                placeholderTextColor={theme.muted}
                value={progTitle}
                onChangeText={setProgTitle}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>DAY & TIME</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Saturday · 5:00 PM - 7:00 PM"
                placeholderTextColor={theme.muted}
                value={progDayTime}
                onChangeText={setProgDayTime}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>SERVICE LEADER / SPEAKER</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Music Director / Pastor"
                placeholderTextColor={theme.muted}
                value={progLeader}
                onChangeText={setProgLeader}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>LOCATION / VENUE</Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Main Sanctuary"
                placeholderTextColor={theme.muted}
                value={progLocation}
                onChangeText={setProgLocation}
              />

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 10 }]}>HIGHLIGHTS (One per line)</Text>
              <TextInput
                style={[styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="e.g. Warmups&#10;Hymn rehearsal&#10;Closing prayer"
                placeholderTextColor={theme.muted}
                multiline
                numberOfLines={3}
                value={progHighlights}
                onChangeText={setProgHighlights}
              />

              <Pressable
                style={({ pressed }) => [styles.submitBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
                onPress={handleAddProgram}
              >
                <Icon name="checkbox-marked-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.submitBtnText}>Add Program</Text>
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

  listContent: { paddingHorizontal: 20, paddingBottom: 80, paddingTop: 10 },
  card: { borderRadius: 22, borderWidth: 1, padding: 18, marginBottom: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: '900', flex: 1, marginRight: 12 },
  reminderBtn: { padding: 4 },
  
  metaRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  metaText: { fontSize: 11, fontWeight: '700' },
  
  highlightContainer: { borderRadius: 16, borderWidth: 1, padding: 12, marginTop: 12 },
  highlightHeading: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase', marginBottom: 6, letterSpacing: 0.5 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  bulletPoint: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  bulletText: { fontSize: 12, fontWeight: '700', flex: 1 },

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

export default ChurchProgramsScreen;
