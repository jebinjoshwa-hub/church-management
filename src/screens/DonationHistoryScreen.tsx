import React, { useState, useMemo } from 'react';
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
import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';
import { DonationRecord } from '../data/store';

const DonationHistoryScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { currentAccount, accounts } = useAuth();
  const { donations, churches } = useStore();

  const [search, setSearch] = useState('');
  const [selectedFundFilter, setSelectedFundFilter] = useState('All');
  const [selectedDonation, setSelectedDonation] = useState<DonationRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Resolve current church ID
  const resolvedChurchId = useMemo(() => {
    return churches.find(c => c.name === currentAccount?.churchName)?.id ?? '';
  }, [churches, currentAccount]);

  // Filter donations based on user role
  const userDonations = useMemo(() => {
    if (currentAccount?.role === 'admin') {
      return donations;
    } else if (currentAccount?.role === 'representative') {
      return donations.filter(d => d.churchId === resolvedChurchId);
    } else {
      // Member: only see own donations
      return donations.filter(d => d.donorMemberId === currentAccount?.userId);
    }
  }, [donations, currentAccount, resolvedChurchId]);

  // Extract unique fund categories from donations
  const fundFilters = useMemo(() => {
    const funds = new Set<string>();
    userDonations.forEach(d => {
      if (d.fund) funds.add(d.fund);
    });
    return ['All', ...Array.from(funds)];
  }, [userDonations]);

  // Filter & Search donations
  const filteredDonations = useMemo(() => {
    return userDonations.filter(d => {
      const donor = accounts.find(a => a.userId === d.donorMemberId);
      const donorName = donor?.fullName ?? 'Anonymous Donor';
      const matchesSearch =
        donorName.toLowerCase().includes(search.toLowerCase()) ||
        d.fund.toLowerCase().includes(search.toLowerCase()) ||
        d.id.toLowerCase().includes(search.toLowerCase());
      
      const matchesFund = selectedFundFilter === 'All' || d.fund === selectedFundFilter;

      return matchesSearch && matchesFund;
    });
  }, [userDonations, search, selectedFundFilter, accounts]);

  // Stats calculation
  const stats = useMemo(() => {
    const total = filteredDonations.reduce((sum, d) => sum + d.amount, 0);
    const count = filteredDonations.length;
    const avg = count > 0 ? Math.round(total / count) : 0;
    return { total, count, avg };
  }, [filteredDonations]);

  const handleSelectDonation = (donation: DonationRecord) => {
    setSelectedDonation(donation);
    setModalVisible(true);
  };

  const getUpiIcon = (fundName: string) => {
    switch (fundName.toLowerCase()) {
      case 'general fund': return { icon: 'church', color: theme.primary };
      case 'building fund': return { icon: 'home-city-outline', color: theme.violet };
      case 'youth ministry': return { icon: 'human-child', color: theme.coral };
      case 'missions & outreach': return { icon: 'earth', color: theme.sky };
      default: return { icon: 'cash-multiple', color: theme.emerald };
    }
  };

  const renderDonationItem = ({ item }: { item: DonationRecord }) => {
    const donor = accounts.find(a => a.userId === item.donorMemberId);
    const donorName = donor?.fullName ?? 'Anonymous Donor';
    const dateStr = new Date(item.dateISO).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const { icon, color } = getUpiIcon(item.fund);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.donationRow,
          { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 }
        ]}
        onPress={() => handleSelectDonation(item)}
      >
        <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
          <Icon name={icon} size={20} color={color} />
        </View>
        <View style={styles.middleCol}>
          <Text style={[styles.donorText, { color: theme.text }]} numberOfLines={1}>
            {currentAccount?.role === 'member' ? item.fund : donorName}
          </Text>
          <Text style={[styles.dateText, { color: theme.muted }]}>
            {dateStr} · {currentAccount?.role === 'member' ? 'Self' : item.fund}
          </Text>
        </View>
        <View style={styles.rightCol}>
          <Text style={[styles.amountText, { color: theme.emerald }]}>
            +₹{item.amount.toLocaleString('en-IN')}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: theme.emeraldSoft }]}>
            <Text style={[styles.statusText, { color: theme.emerald }]}>Success</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  const activeDonationDetails = useMemo(() => {
    if (!selectedDonation) return null;
    const donor = accounts.find(a => a.userId === selectedDonation.donorMemberId);
    const church = churches.find(c => c.id === selectedDonation.churchId);
    return {
      id: selectedDonation.id,
      donorName: donor?.fullName ?? 'Anonymous Donor',
      email: donor?.email ?? 'member@faithconnect.org',
      churchName: church?.name ?? currentAccount?.churchName ?? 'FaithConnect Branch',
      fund: selectedDonation.fund,
      amount: selectedDonation.amount,
      date: new Date(selectedDonation.dateISO).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };
  }, [selectedDonation, accounts, churches, currentAccount]);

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
          <Text style={[styles.kicker, { color: theme.primary }]}>GIVING HISTORY</Text>
          <Text style={[styles.title, { color: theme.text }]}>Transaction Details</Text>
        </View>
        <View style={[styles.headerIconWrap, { backgroundColor: theme.primarySoft }]}>
          <Icon name="history" size={20} color={theme.primary} />
        </View>
      </View>

      {/* Summary KPI Cards */}
      <View style={styles.kpiContainer}>
        <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.kpiLabel, { color: theme.muted }]}>TOTAL GIVEN</Text>
          <Text style={[styles.kpiValue, { color: theme.emerald }]}>
            ₹{stats.total.toLocaleString('en-IN')}
          </Text>
        </View>
        <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.kpiLabel, { color: theme.muted }]}>TRANSACTIONS</Text>
          <Text style={[styles.kpiValue, { color: theme.text }]}>{stats.count}</Text>
        </View>
        <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.kpiLabel, { color: theme.muted }]}>AVERAGE</Text>
          <Text style={[styles.kpiValue, { color: theme.primary }]}>
            ₹{stats.avg.toLocaleString('en-IN')}
          </Text>
        </View>
      </View>

      {/* Search & Filters */}
      <View style={styles.searchSection}>
        <View style={[styles.searchWrapper, { borderColor: theme.border, backgroundColor: theme.card }]}>
          <Icon name="magnify" size={20} color={theme.muted} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search by donor, fund, or ID..."
            placeholderTextColor={theme.muted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <Pressable onPress={() => setSearch('')}>
              <Icon name="close-circle" size={16} color={theme.muted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {fundFilters.map((fund) => {
            const isSelected = selectedFundFilter === fund;
            return (
              <Pressable
                key={fund}
                style={({ pressed }) => [
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? theme.primary : theme.card,
                    borderColor: isSelected ? theme.primary : theme.border,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
                onPress={() => setSelectedFundFilter(fund)}
              >
                <Text style={[styles.filterChipText, { color: isSelected ? '#FFF' : theme.text }]}>
                  {fund}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Donations List */}
      <FlatList
        data={filteredDonations}
        keyExtractor={(item) => item.id}
        renderItem={renderDonationItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="cash-remove" size={44} color={theme.muted} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No transactions found</Text>
            <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
              Donations will show up here after a secure payment.
            </Text>
          </View>
        }
      />

      {/* DIGITAL RECEIPT MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          {activeDonationDetails && (
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              {/* Receipt Header Style */}
              <View style={styles.receiptLogoRow}>
                <View style={[styles.successIconBox, { backgroundColor: theme.emerald }]}>
                  <Icon name="check-bold" size={24} color="#FFF" />
                </View>
                <Text style={[styles.receiptMainTitle, { color: theme.text }]}>Transaction Successful</Text>
                <Text style={[styles.receiptRefText, { color: theme.muted }]}>Ref ID: {activeDonationDetails.id}</Text>
              </View>

              {/* Amount Centerpiece */}
              <View style={[styles.receiptAmountCenter, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <Text style={[styles.receiptCenterAmt, { color: theme.emerald }]}>
                  ₹{activeDonationDetails.amount.toLocaleString('en-IN')}
                </Text>
                <Text style={[styles.receiptCenterFund, { color: theme.muted }]}>
                  contributed to {activeDonationDetails.fund}
                </Text>
              </View>

              {/* Receipt Body */}
              <View style={styles.receiptDetailsList}>
                <View style={styles.receiptDetailsRow}>
                  <Text style={[styles.receiptLabelText, { color: theme.muted }]}>DONOR MEMBER</Text>
                  <Text style={[styles.receiptValText, { color: theme.text }]}>{activeDonationDetails.donorName}</Text>
                </View>
                <View style={styles.receiptDetailsRow}>
                  <Text style={[styles.receiptLabelText, { color: theme.muted }]}>CHURCH BRANCH</Text>
                  <Text style={[styles.receiptValText, { color: theme.text }]}>{activeDonationDetails.churchName}</Text>
                </View>
                <View style={styles.receiptDetailsRow}>
                  <Text style={[styles.receiptLabelText, { color: theme.muted }]}>TIMESTAMP</Text>
                  <Text style={[styles.receiptValText, { color: theme.text }]}>{activeDonationDetails.date}</Text>
                </View>
                <View style={styles.receiptDetailsRow}>
                  <Text style={[styles.receiptLabelText, { color: theme.muted }]}>GATEWAY</Text>
                  <Text style={[styles.receiptValText, { color: theme.text }]}>UPI Secure Channel</Text>
                </View>
                <View style={styles.receiptDetailsRow}>
                  <Text style={[styles.receiptLabelText, { color: theme.muted }]}>STATUS</Text>
                  <View style={[styles.successPill, { backgroundColor: theme.emeraldSoft }]}>
                    <Text style={[styles.successPillText, { color: theme.emerald }]}>COMPLETED</Text>
                  </View>
                </View>
              </View>

              {/* Dashed line */}
              <View style={[styles.dashedLine, { borderColor: theme.border }]} />

              {/* Buttons */}
              <View style={styles.modalButtons}>
                <Pressable
                  style={({ pressed }) => [styles.shareBtn, { borderColor: theme.border, opacity: pressed ? 0.75 : 1 }]}
                  onPress={() => Alert.alert('Share Success', 'Receipt has been copied to your clipboard.')}
                >
                  <Icon name="share-variant-outline" size={18} color={theme.text} style={{ marginRight: 6 }} />
                  <Text style={[styles.shareBtnText, { color: theme.text }]}>Share</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.closeBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeBtnText}>Done</Text>
                </Pressable>
              </View>
            </View>
          )}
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

  kpiContainer: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginTop: 14 },
  kpiCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 12, alignItems: 'center' },
  kpiLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginBottom: 4 },
  kpiValue: { fontSize: 16, fontWeight: '900' },

  searchSection: { paddingHorizontal: 20, marginTop: 16 },
  searchWrapper: { height: 46, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '600', padding: 0 },
  filterScroll: { gap: 8, paddingBottom: 6 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1 },
  filterChipText: { fontSize: 11, fontWeight: '800' },

  listContent: { paddingHorizontal: 20, paddingBottom: 30, paddingTop: 10 },
  donationRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, borderWidth: 1, marginBottom: 10 },
  iconContainer: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  middleCol: { flex: 1, marginRight: 8 },
  donorText: { fontSize: 14, fontWeight: '800' },
  dateText: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  rightCol: { alignItems: 'flex-end' },
  amountText: { fontSize: 14, fontWeight: '900', marginBottom: 2 },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 9, fontWeight: '900' },

  emptyContainer: { alignItems: 'center', padding: 40, marginTop: 20 },
  emptyTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  emptySubtitle: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', maxWidth: 360, borderRadius: 24, padding: 20, alignItems: 'center' },
  receiptLogoRow: { alignItems: 'center', marginBottom: 16 },
  successIconBox: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  receiptMainTitle: { fontSize: 16, fontWeight: '900', marginBottom: 2 },
  receiptRefText: { fontSize: 11, fontWeight: '600' },

  receiptAmountCenter: { width: '100%', borderRadius: 18, borderWidth: 1, padding: 14, alignItems: 'center', marginBottom: 18 },
  receiptCenterAmt: { fontSize: 26, fontWeight: '900', marginBottom: 2 },
  receiptCenterFund: { fontSize: 11, fontWeight: '700' },

  receiptDetailsList: { width: '100%', gap: 10, marginBottom: 16 },
  receiptDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  receiptLabelText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  receiptValText: { fontSize: 12, fontWeight: '800', maxWidth: '65%', textAlign: 'right' },
  successPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  successPillText: { fontSize: 9, fontWeight: '900' },

  dashedLine: { width: '100%', borderTopWidth: 1, borderStyle: 'dashed', marginVertical: 14 },

  modalButtons: { flexDirection: 'row', gap: 10, width: '100%' },
  shareBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  shareBtnText: { fontSize: 13, fontWeight: '800' },
  closeBtn: { flex: 1.5, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  closeBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900' },
});

export default DonationHistoryScreen;
