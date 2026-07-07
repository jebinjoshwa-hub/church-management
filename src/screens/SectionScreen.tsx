import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTheme } from '../theme';

type SectionScreenProps = {
  title: string;
  subtitle: string;
  summary: string;
  highlights: string[];
  accent?: 'primary' | 'success' | 'warning' | 'danger';
};

const ACCENT_MAP: Record<NonNullable<SectionScreenProps['accent']>, string> = {
  primary: '#2563eb',
  success: '#059669',
  warning: '#d97706',
  danger: '#dc2626',
};

const SectionScreen = ({ title, subtitle, summary, highlights, accent = 'primary' }: SectionScreenProps) => {
  const theme = getTheme(useColorScheme() === 'dark');
  const accentColor = ACCENT_MAP[accent];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.badge, { color: accentColor }]}>Section</Text>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>{subtitle}</Text>
        </View>

        <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.summaryLabel, { color: accentColor }]}>Overview</Text>
          <Text style={[styles.summaryText, { color: theme.text }]}>{summary}</Text>
        </View>

        <View style={styles.listSection}>
          {highlights.map(item => (
            <View key={item} style={[styles.highlightCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.highlightMark, { backgroundColor: accentColor }]} />
              <Text style={[styles.highlightText, { color: theme.text }]}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  badge: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  summaryCard: {
    marginHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 18,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  listSection: {
    paddingHorizontal: 20,
    gap: 12,
  },
  highlightCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  highlightMark: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  highlightText: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
});

export default SectionScreen;

