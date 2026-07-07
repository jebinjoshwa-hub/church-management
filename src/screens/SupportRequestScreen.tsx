import React, { useState, useCallback } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/AnimatedIcon';

import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { SupportRequestCategory } from '../data/store';
import { getTheme } from '../theme';

const CATEGORIES: { label: SupportRequestCategory; iconName: string; desc: string }[] = [
  { label: 'Bug Report', iconName: 'bug-outline', desc: 'Something is broken or not working correctly' },
  { label: 'Feature Request', iconName: 'lightbulb-outline', desc: 'Suggest a new feature or improvement' },
  { label: 'Content Update', iconName: 'pencil-outline', desc: 'Request changes to existing content or data' },
  { label: 'Account Issue', iconName: 'shield-key-outline', desc: 'Problems with your account or access' },
  { label: 'Other', iconName: 'chat-question-outline', desc: 'Any other question or concern' },
];

const STATUS_COLORS: Record<string, string> = {
  Open: '#f59e0b',
  'In Progress': '#3b82f6',
  Resolved: '#10b981',
  Closed: '#6b7280',
};

const SupportRequestScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { currentAccount } = useAuth();
  const { supportRequests, createSupportRequest } = useStore();

  // Filter requests from this representative
  const myRequests = supportRequests.filter(
    r => r.representativeName === (currentAccount?.fullName ?? '')
  );

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SupportRequestCategory | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const resetForm = useCallback(() => {
    setSelectedCategory(null);
    setSubject('');
    setDescription('');
    setShowForm(false);
    setShowCategoryPicker(false);
  }, []);

  const handleSubmit = useCallback(() => {
    if (!selectedCategory) {
      Alert.alert('Missing Category', 'Please select a category for your request.');
      return;
    }
    if (!subject.trim()) {
      Alert.alert('Missing Subject', 'Please enter a subject for your request.');
      return;
    }
    if (description.trim().length < 20) {
      Alert.alert('More Detail Needed', 'Please provide a more detailed description (at least 20 characters).');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      createSupportRequest({
        representativeName: currentAccount?.fullName ?? 'Unknown Representative',
        churchName: currentAccount?.churchName ?? 'Unknown Church',
        category: selectedCategory,
        subject: subject.trim(),
        description: description.trim(),
      });
      setSubmitting(false);
      resetForm();
      Alert.alert(
        '✅ Request Submitted',
        'Your request has been sent to the admin. You will be notified once it is reviewed.',
        [{ text: 'OK', style: 'default' }]
      );
    }, 800);
  }, [selectedCategory, subject, description, currentAccount, createSupportRequest, resetForm]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const categoryInfo = CATEGORIES.find(c => c.label === selectedCategory);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={22} color={theme.primary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Support & Requests</Text>
          <Text style={[styles.headerSubtitle, { color: theme.muted }]}>Report issues or suggest improvements</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.newBtn,
            { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={() => setShowForm(true)}
        >
          <Icon name="plus" size={14} color="#fff" />
          <Text style={styles.newBtnText}> New</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Info Banner */}
        <View style={[styles.infoBanner, { backgroundColor: theme.primarySoft, borderColor: theme.primary + '30' }]}>
          <View style={[styles.infoBannerIconWrap, { backgroundColor: theme.primary + '20' }]}>
            <Icon name="headset" size={24} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.infoBannerTitle, { color: theme.primary }]}>Direct Line to Admin</Text>
            <Text style={[styles.infoBannerDesc, { color: theme.muted }]}>
              Submit bug reports, feature requests, content updates, or any other concern directly to the admin team.
            </Text>
          </View>
        </View>

        {/* My Requests */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          My Requests {myRequests.length > 0 ? `(${myRequests.length})` : ''}
        </Text>

        {myRequests.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.emptyIconWrap, { backgroundColor: theme.primarySoft }]}>
              <Icon name="inbox-outline" size={36} color={theme.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No requests yet</Text>
            <Text style={[styles.emptyDesc, { color: theme.muted }]}>
              Tap "+ New" above to send your first request or report to the admin.
            </Text>
          </View>
        ) : (
          myRequests.map((req) => {
            const catInfo = CATEGORIES.find(c => c.label === req.category);
            const statusColor = STATUS_COLORS[req.status] ?? '#6b7280';
            return (
              <View
                key={req.id}
                style={[styles.requestCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <View style={styles.requestCardTop}>
                  <View style={[styles.categoryChip, { backgroundColor: theme.primarySoft }]}>
                    <Icon name={catInfo?.iconName ?? 'tag-outline'} size={13} color={theme.primary} />
                    <Text style={[styles.categoryChipLabel, { color: theme.primary }]}>{req.category}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                    <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                    <Text style={[styles.statusText, { color: statusColor }]}>{req.status}</Text>
                  </View>
                </View>
                <Text style={[styles.requestSubject, { color: theme.text }]}>{req.subject}</Text>
                <Text style={[styles.requestDescription, { color: theme.muted }]} numberOfLines={3}>
                  {req.description}
                </Text>
                <View style={styles.requestFooter}>
                  <View style={styles.requestFooterItem}>
                    <Icon name="calendar-outline" size={12} color={theme.muted} />
                    <Text style={[styles.requestDate, { color: theme.muted }]}> {formatDate(req.createdAtISO)}</Text>
                  </View>
                  <View style={styles.requestFooterItem}>
                    <Icon name="church" size={12} color={theme.muted} />
                    <Text style={[styles.requestChurch, { color: theme.muted }]}> {req.churchName}</Text>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* New Request Modal */}
      <Modal
        visible={showForm}
        animationType="slide"
        transparent
        onRequestClose={resetForm}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.card }]}>
            {/* Modal Handle */}
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={[styles.modalTitle, { color: theme.text }]}>New Request</Text>
              <Text style={[styles.modalSubtitle, { color: theme.muted }]}>
                Fill in the details below and the admin will be notified.
              </Text>

              {/* Category Selector */}
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Category *</Text>
              <Pressable
                style={[
                  styles.categorySelector,
                  {
                    backgroundColor: theme.bg,
                    borderColor: selectedCategory ? theme.primary : theme.border,
                  },
                ]}
                onPress={() => setShowCategoryPicker(true)}
              >
                {selectedCategory ? (
                  <View style={styles.selectedCategoryRow}>
                    <Icon name={categoryInfo?.iconName ?? 'tag-outline'} size={22} color={theme.primary} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.selectedCategoryLabel, { color: theme.text }]}>
                        {selectedCategory}
                      </Text>
                      <Text style={[styles.selectedCategoryDesc, { color: theme.muted }]} numberOfLines={1}>
                        {categoryInfo?.desc}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text style={[styles.categorySelectorPlaceholder, { color: theme.muted }]}>
                    Select a category…
                  </Text>
                )}
                <Icon name="chevron-down" size={18} color={theme.muted} />
              </Pressable>

              {/* Subject */}
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Subject *</Text>
              <TextInput
                style={[
                  styles.textInput,
                  { backgroundColor: theme.bg, color: theme.text, borderColor: subject ? theme.primary : theme.border },
                ]}
                placeholder="Brief title for your request"
                placeholderTextColor={theme.muted}
                value={subject}
                onChangeText={setSubject}
                maxLength={80}
              />

              {/* Description */}
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Description *</Text>
              <TextInput
                style={[
                  styles.textArea,
                  { backgroundColor: theme.bg, color: theme.text, borderColor: description.length >= 20 ? theme.primary : theme.border },
                ]}
                placeholder="Provide a detailed description of your request, issue, or suggestion…"
                placeholderTextColor={theme.muted}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                maxLength={1000}
              />
              <Text style={[styles.charCount, { color: description.length >= 20 ? theme.success : theme.muted }]}>
                {description.length}/1000 {description.length < 20 ? `(${20 - description.length} more chars needed)` : '✓'}
              </Text>

              {/* Actions */}
              <View style={styles.modalActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.cancelBtn,
                    { borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
                  ]}
                  onPress={resetForm}
                >
                  <Text style={[styles.cancelBtnText, { color: theme.muted }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.submitBtn,
                    { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
                  ]}
                  onPress={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.submitBtnText}>Submit Request</Text>
                  )}
                </Pressable>
              </View>

              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        animationType="fade"
        transparent
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <TouchableOpacity
          style={styles.categoryPickerOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryPicker(false)}
        >
          <View style={[styles.categoryPickerSheet, { backgroundColor: theme.card }]}>
            <Text style={[styles.categoryPickerTitle, { color: theme.text }]}>Select Category</Text>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat.label}
                style={({ pressed }) => [
                  styles.categoryPickerItem,
                  {
                    backgroundColor:
                      selectedCategory === cat.label
                        ? theme.primarySoft
                        : pressed
                        ? theme.bg
                        : 'transparent',
                    borderColor: selectedCategory === cat.label ? theme.primary + '40' : 'transparent',
                  },
                ]}
                onPress={() => {
                  setSelectedCategory(cat.label);
                  setShowCategoryPicker(false);
                }}
              >
                <View style={[styles.categoryPickerItemIconWrap, { backgroundColor: selectedCategory === cat.label ? theme.primary + '20' : theme.cardAlt }]}>
                  <Icon name={cat.iconName} size={20} color={selectedCategory === cat.label ? theme.primary : theme.muted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.categoryPickerItemLabel, { color: theme.text }]}>{cat.label}</Text>
                  <Text style={[styles.categoryPickerItemDesc, { color: theme.muted }]}>{cat.desc}</Text>
                </View>
                {selectedCategory === cat.label && (
                  <Icon name="check-circle" size={20} color={theme.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 8, marginRight: 4 },
  headerCenter: { flex: 1, marginLeft: 4 },
  headerTitle: { fontSize: 17, fontWeight: '900', letterSpacing: -0.3 },
  headerSubtitle: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  newBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },

  scrollContent: { padding: 20 },

  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  infoBannerIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  infoBannerTitle: { fontSize: 14, fontWeight: '900', marginBottom: 4 },
  infoBannerDesc: { fontSize: 12, fontWeight: '600', lineHeight: 17 },

  sectionTitle: { fontSize: 16, fontWeight: '900', marginBottom: 14, letterSpacing: -0.2 },

  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
  },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '900', marginBottom: 6 },
  emptyDesc: { fontSize: 13, fontWeight: '600', textAlign: 'center', lineHeight: 19 },

  requestCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  requestCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  categoryChipLabel: { fontSize: 11, fontWeight: '800' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: '800' },
  requestSubject: { fontSize: 15, fontWeight: '900', marginBottom: 6, letterSpacing: -0.2 },
  requestDescription: { fontSize: 13, fontWeight: '500', lineHeight: 19, marginBottom: 14 },
  requestFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  requestFooterItem: { flexDirection: 'row', alignItems: 'center' },
  requestDate: { fontSize: 11, fontWeight: '600' },
  requestChurch: { fontSize: 11, fontWeight: '600' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 14,
    maxHeight: '92%',
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: '900', marginBottom: 4, letterSpacing: -0.5 },
  modalSubtitle: { fontSize: 13, fontWeight: '600', marginBottom: 24, lineHeight: 18 },

  fieldLabel: { fontSize: 13, fontWeight: '800', marginBottom: 8, letterSpacing: 0.2 },
  textInput: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 20,
  },
  textArea: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontWeight: '600',
    minHeight: 130,
    marginBottom: 6,
  },
  charCount: { fontSize: 11, fontWeight: '700', marginBottom: 24, textAlign: 'right' },

  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  categorySelectorPlaceholder: { flex: 1, fontSize: 15, fontWeight: '600' },
  categorySelectorArrow: { fontSize: 12, marginLeft: 8 },
  selectedCategoryRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  selectedCategoryIcon: { fontSize: 22 },
  selectedCategoryLabel: { fontSize: 14, fontWeight: '800' },
  selectedCategoryDesc: { fontSize: 11, fontWeight: '600', marginTop: 1 },

  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '800' },
  submitBtn: {
    flex: 2,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '900' },

  // Category Picker
  categoryPickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  categoryPickerSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  categoryPickerTitle: { fontSize: 18, fontWeight: '900', marginBottom: 16 },
  categoryPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  categoryPickerItemIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  categoryPickerItemLabel: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  categoryPickerItemDesc: { fontSize: 11, fontWeight: '600' },
});

export default SupportRequestScreen;
