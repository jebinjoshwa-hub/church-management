import React from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getTheme } from '../theme';
import Icon from '../components/AnimatedIcon';

const WelcomeScreen = ({ navigation }: any) => {
  const theme = getTheme(useColorScheme() === 'dark');

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <View style={styles.container}>
        
        {/* Brand/Hero Section */}
        <View style={styles.heroSection}>
          <View style={[styles.logoOutline, { borderColor: theme.primary }]}>
            <View style={[styles.logoIconWrap, { backgroundColor: theme.primarySoft }]}>
              <Icon name="church" size={48} color={theme.primary} />
            </View>
          </View>
          <Text style={[styles.brandName, { color: theme.text }]}>FaithConnect</Text>
          <Text style={[styles.tagline, { color: theme.muted }]}>
            Connect, coordinate, and grow together in fellowship
          </Text>
        </View>

        {/* Action Buttons Section */}
        <View style={styles.actionSection}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 },
            ]}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryBtn,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
            onPress={() => navigation.navigate('RegisterMember')}
          >
            <Text style={[styles.secondaryBtnText, { color: theme.text }]}>Register as Member</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.linkBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={[styles.linkBtnText, { color: theme.muted }]}>Forgot Password?</Text>
          </Pressable>
        </View>

        {/* Footer info */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.muted }]}>FaithConnect Platform v1.0.0</Text>
          <Text style={[styles.footerSubText, { color: theme.muted }]}>Branch Management Edition</Text>
        </View>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 28, justifyContent: 'space-between', paddingVertical: 40 },
  
  heroSection: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoOutline: {
    width: 90,
    height: 90,
    borderRadius: 28,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoIconWrap: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 36 },
  brandName: { fontSize: 32, fontWeight: '900', letterSpacing: -1, marginBottom: 8 },
  tagline: { fontSize: 14, fontWeight: '600', textAlign: 'center', maxWidth: 280, lineHeight: 20 },

  actionSection: { width: '100%', gap: 12, marginBottom: 24 },
  primaryBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '900' },
  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '800' },
  linkBtn: { alignItems: 'center', paddingVertical: 10 },
  linkBtnText: { fontSize: 13, fontWeight: '800' },

  footer: { alignItems: 'center' },
  footerText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  footerSubText: { fontSize: 10, fontWeight: '600', marginTop: 2 },
});

export default WelcomeScreen;
