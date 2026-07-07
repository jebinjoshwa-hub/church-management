import React, { useState, useMemo, useRef } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  Switch,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';
import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';
import BottomNavBar from '../components/BottomNavBar';

type PrayerRequest = {
  id: string;
  category: 'Healing' | 'Guidance' | 'Family' | 'Thanksgiving' | 'Other';
  text: string;
  author: string;
  amens: number;
  prayedByMe: boolean;
  dateStr: string;
};

const INITIAL_REQUESTS: PrayerRequest[] = [
  {
    id: 'pr-1',
    category: 'Healing',
    text: "Please pray for my grandmother's recovery from heart surgery. The surgery was successful but she is still in the ICU.",
    author: 'Sarah Jenkins',
    amens: 18,
    prayedByMe: false,
    dateStr: '2 hours ago',
  },
  {
    id: 'pr-2',
    category: 'Guidance',
    text: 'Requesting wisdom and peace during my final university exams next week. It has been a stressful semester.',
    author: 'Daniel K.',
    amens: 9,
    prayedByMe: false,
    dateStr: '5 hours ago',
  },
  {
    id: 'pr-3',
    category: 'Thanksgiving',
    text: 'Praising God for a new job opportunity after 6 months of searching! Thank you all for your past prayers.',
    author: 'Robert Chen',
    amens: 32,
    prayedByMe: true,
    dateStr: 'Yesterday',
  },
  {
    id: 'pr-4',
    category: 'Family',
    text: 'Prayers for restoration and understanding in our family relationships during this transition period.',
    author: 'Anonymous Member',
    amens: 14,
    prayedByMe: false,
    dateStr: '2 days ago',
  },
];

const CATEGORIES = ['Healing', 'Guidance', 'Family', 'Thanksgiving', 'Other'] as const;

const PrayerRequestsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { currentAccount } = useAuth();

  const [requests, setRequests] = useState<PrayerRequest[]>(INITIAL_REQUESTS);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Sheet Form States
  const [formVisible, setFormVisible] = useState(false);
  const [requestText, setRequestText] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [formCategory, setFormCategory] = useState<typeof CATEGORIES[number]>('Healing');

  const filteredRequests = useMemo(() => {
    return requests.filter(r => {
      const matchesSearch = r.text.toLowerCase().includes(search.toLowerCase()) || r.author.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || r.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [requests, search, selectedCategory]);

  const handleToggleAmen = (id: string) => {
    setRequests(prev => prev.map(r => {
      if (r.id === id) {
        return {
          ...r,
          amens: r.prayedByMe ? r.amens - 1 : r.amens + 1,
          prayedByMe: !r.prayedByMe
        };
      }
      return r;
    }));
  };

  const handleSubmitRequest = () => {
    if (!requestText.trim()) {
      Alert.alert('Empty Request', 'Please tell us what we can pray for.');
      return;
    }

    const newRequest: PrayerRequest = {
      id: `pr-${Date.now()}`,
      category: formCategory,
      text: requestText.trim(),
      author: anonymous ? 'Anonymous Member' : (currentAccount?.fullName ?? 'Church Member'),
      amens: 0,
      prayedByMe: false,
      dateStr: 'Just now',
    };

    setRequests(prev => [newRequest, ...prev]);
    setRequestText('');
    setAnonymous(false);
    setFormCategory('Healing');
    setFormVisible(false);
    
    Alert.alert('Request Shared', 'Your prayer request has been posted on the wall. The community will pray with you.');
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Healing': return theme.coral;
      case 'Guidance': return theme.sky;
      case 'Family': return theme.violet;
      case 'Thanksgiving': return theme.emerald;
      default: return theme.muted;
    }
  };

  const renderRequestItem = ({ item }: { item: PrayerRequest }) => {
    const color = getCategoryColor(item.category);
    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: color + '15' }]}>
            <View style={[styles.categoryDot, { backgroundColor: color }]} />
            <Text style={[styles.categoryText, { color }]}>{item.category}</Text>
          </View>
          <Text style={[styles.dateText, { color: theme.muted }]}>{item.dateStr}</Text>
        </View>

        <Text style={[styles.cardBodyText, { color: theme.text }]}>{item.text}</Text>

        <View style={[styles.divider, { borderColor: theme.border }]} />

        <View style={styles.cardFooter}>
          <Text style={[styles.authorText, { color: theme.muted }]}>
            Shared by <Text style={{ color: theme.text, fontWeight: '800' }}>{item.author}</Text>
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.amenBtn,
              {
                backgroundColor: item.prayedByMe ? theme.primary : theme.cardAlt,
                borderColor: item.prayedByMe ? theme.primary : theme.border,
                opacity: pressed ? 0.85 : 1,
              }
            ]}
            onPress={() => handleToggleAmen(item.id)}
          >
            <Icon
              name={item.prayedByMe ? 'hands-pray' : 'hands-pray'}
              size={16}
              color={item.prayedByMe ? '#FFF' : theme.text}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.amenBtnText, { color: item.prayedByMe ? '#FFF' : theme.text }]}>
              {item.prayedByMe ? 'Amen' : 'Amen'} ({item.amens})
            </Text>
          </Pressable>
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
          <Text style={[styles.kicker, { color: theme.primary }]}>PRAYER FELLOWSHIP</Text>
          <Text style={[styles.title, { color: theme.text }]}>Prayer Requests</Text>
        </View>
        <View style={[styles.headerIconWrap, { backgroundColor: theme.primarySoft }]}>
          <Icon name="hands-pray" size={20} color={theme.primary} />
        </View>
      </View>

      {/* Search & Filters */}
      <View style={styles.searchSection}>
        <View style={[styles.searchWrapper, { borderColor: theme.border, backgroundColor: theme.card }]}>
          <Icon name="magnify" size={20} color={theme.muted} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search prayers..."
            placeholderTextColor={theme.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['All', ...CATEGORIES].map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                style={({ pressed }) => [
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? theme.primary : theme.card,
                    borderColor: isSelected ? theme.primary : theme.border,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.filterChipText, { color: isSelected ? '#FFF' : theme.text }]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Wall Feed */}
      <FlatList
        data={filteredRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequestItem}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="hands-pray" size={44} color={theme.muted} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No requests found</Text>
            <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
              Be the first to share a prayer need with the branch.
            </Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <Pressable
        style={({ pressed }) => [styles.fab, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
        onPress={() => setFormVisible(true)}
      >
        <Icon name="plus" size={24} color="#FFF" />
      </Pressable>

      {/* SHARE PRAYER MODAL */}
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
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Share a Prayer Request</Text>
              <Pressable style={styles.sheetCloseBtn} onPress={() => setFormVisible(false)}>
                <Icon name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.sheetScroll} keyboardShouldPersistTaps="handled">
              
              <Text style={[styles.fieldLabel, { color: theme.muted }]}>CATEGORY</Text>
              <View style={styles.categoryPickerRow}>
                {CATEGORIES.map((cat) => {
                  const isSelected = formCategory === cat;
                  const color = getCategoryColor(cat);
                  return (
                    <Pressable
                      key={cat}
                      style={({ pressed }) => [
                        styles.formCategoryChip,
                        {
                          backgroundColor: isSelected ? color : theme.cardAlt,
                          borderColor: isSelected ? color : theme.border,
                          opacity: pressed ? 0.85 : 1,
                        }
                      ]}
                      onPress={() => setFormCategory(cat)}
                    >
                      <Text style={[styles.formCategoryText, { color: isSelected ? '#FFF' : theme.text }]}>
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { color: theme.muted, marginTop: 16 }]}>WHAT CAN WE PRAY FOR?</Text>
              <TextInput
                style={[styles.textArea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
                placeholder="Type your prayer need here..."
                placeholderTextColor={theme.muted}
                multiline
                numberOfLines={4}
                value={requestText}
                onChangeText={setRequestText}
              />

              <View style={[styles.switchRow, { borderColor: theme.border }]}>
                <View style={styles.switchLeft}>
                  <Text style={[styles.switchLabel, { color: theme.text }]}>Share Anonymously</Text>
                  <Text style={[styles.switchSub, { color: theme.muted }]}>Hide your name from the public wall</Text>
                </View>
                <Switch
                  value={anonymous}
                  onValueChange={setAnonymous}
                  trackColor={{ false: theme.border, true: theme.primary }}
                  thumbColor="#FFF"
                />
              </View>

              <Pressable
                style={({ pressed }) => [styles.submitBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
                onPress={handleSubmitRequest}
              >
                <Icon name="checkbox-marked-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.submitBtnText}>Post Request</Text>
              </Pressable>

            </ScrollView>
          </View>
        </View>
      </Modal>

      <BottomNavBar activeTab="prayer" />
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

  searchSection: { paddingHorizontal: 20, marginTop: 14 },
  searchWrapper: { height: 46, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '600', padding: 0 },
  filterScroll: { gap: 8, paddingBottom: 6 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1 },
  filterChipText: { fontSize: 11, fontWeight: '800' },

  feedContent: { paddingHorizontal: 20, paddingBottom: 80, paddingTop: 10 },
  card: { borderRadius: 22, borderWidth: 1, padding: 18, marginBottom: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  categoryDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  categoryText: { fontSize: 10, fontWeight: '900' },
  dateText: { fontSize: 11, fontWeight: '600' },
  cardBodyText: { fontSize: 14, fontWeight: '600', lineHeight: 22, marginBottom: 14 },
  divider: { borderTopWidth: 1, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  authorText: { fontSize: 11, fontWeight: '700' },
  amenBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  amenBtnText: { fontSize: 11, fontWeight: '800' },

  emptyContainer: { alignItems: 'center', padding: 40, marginTop: 20 },
  emptyTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  emptySubtitle: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18 },

  fab: { position: 'absolute', bottom: 90, right: 20, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },

  // Sheet Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheetContainer: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '85%' },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'center', marginVertical: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  sheetTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  sheetCloseBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  sheetScroll: { paddingHorizontal: 20, paddingBottom: 40 },

  fieldLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 8 },
  categoryPickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  formCategoryChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  formCategoryText: { fontSize: 12, fontWeight: '800' },

  textArea: { height: 110, borderRadius: 14, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, fontWeight: '600', textAlignVertical: 'top', marginTop: 8 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, borderTopWidth: 1, paddingTop: 16 },
  switchLeft: { flex: 1, marginRight: 8 },
  switchLabel: { fontSize: 14, fontWeight: '800' },
  switchSub: { fontSize: 11, fontWeight: '600', marginTop: 2 },

  submitBtn: { height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
});

export default PrayerRequestsScreen;
