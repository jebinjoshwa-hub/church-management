import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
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

import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';
import Icon from '../components/AnimatedIcon';

const ForgotPasswordScreen = ({ navigation }: any) => {
  const theme = getTheme(useColorScheme() === 'dark');
  const { requestPasswordReset, confirmPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  // ── Entrance animation ──────────────────────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(32)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 520,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // ── Business logic (unchanged) ───────────────────────────────────────────────
  const sendOtp = async () => {
    setIsBusy(true);
    const result = await requestPasswordReset(email);
    setIsBusy(false);

    if (!result.ok || !result.otp) {
      setError(result.message);
      setMessage('');
      Alert.alert('OTP blocked', result.message);
      return;
    }

    setError('');
    setGeneratedOtp(result.otp);
    setMessage('OTP generated for this device demo.');
    Alert.alert('OTP generated', `Use this code to reset your password: ${result.otp}`);
  };

  const resetPassword = async () => {
    setIsBusy(true);
    const result = await confirmPasswordReset(email, otp, newPassword, confirmPassword);
    setIsBusy(false);

    if (!result.ok) {
      setError(result.message);
      Alert.alert('Reset blocked', result.message);
      return;
    }

    setError('');
    setMessage(result.message);
    setGeneratedOtp('');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    Alert.alert('Password updated', result.message, [
      {
        text: 'Continue',
        onPress: () =>
          navigation.navigate('Login', {
            prefillUserId: email,
            message: 'Password reset complete.',
          }),
      },
    ]);
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.animatedWrapper,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* ── Header ── */}
            <View style={styles.header}>
              {/* Lock icon badge */}
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: theme.primarySoft, borderColor: theme.primary },
                ]}
              >
                <Icon name="lock-reset" size={34} color={theme.primary} />
              </View>

              <Text style={[styles.kicker, { color: theme.primary }]}>Forgot Password</Text>
              <Text style={[styles.title, { color: theme.text }]}>Reset Password</Text>
              <Text style={[styles.subtitle, { color: theme.muted }]}>
                Enter your registered email address to receive a one-time password (OTP) for resetting your password.
              </Text>
            </View>

            {/* ── Main card ── */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  shadowColor: theme.isDark ? '#000' : '#1e293b',
                },
              ]}
            >
              {/* User ID field */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.muted }]}>Email Address</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor={theme.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              {/* Send OTP button */}
              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  {
                    backgroundColor: theme.primary,
                    opacity: pressed || isBusy ? 0.85 : 1,
                    shadowColor: theme.primary,
                  },
                ]}
                onPress={sendOtp}
                disabled={isBusy}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="email-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.primaryButtonText}>
                    {isBusy ? 'Sending\u2026' : 'Send OTP'}
                  </Text>
                </View>
              </Pressable>

              {/* OTP display card */}
              <View
                style={[
                  styles.otpCard,
                  {
                    backgroundColor: theme.cardAlt,
                    borderColor: generatedOtp ? theme.primary : theme.border,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Icon name="key-variant" size={16} color={theme.muted} style={{ marginRight: 6 }} />
                  <Text style={[styles.otpTitle, { color: theme.muted, marginBottom: 0 }]}>
                    One-Time Password
                  </Text>
                </View>
                <Text
                  style={[
                    styles.otpCode,
                    { color: generatedOtp ? theme.primary : theme.muted },
                  ]}
                >
                  {generatedOtp || '\u2014\u2014\u2014\u2014\u2014\u2014'}
                </Text>
                {generatedOtp ? (
                  <Text style={[styles.otpHint, { color: theme.muted }]}>
                    Use this code in the field below
                  </Text>
                ) : (
                  <Text style={[styles.otpHint, { color: theme.muted }]}>
                    Waiting for OTP generation
                  </Text>
                )}
              </View>

              {/* OTP input */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.muted }]}>Enter OTP</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="Enter the OTP"
                  placeholderTextColor={theme.muted}
                  keyboardType="number-pad"
                  autoCapitalize="none"
                />
              </View>

              {/* New Password */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.muted }]}>New Password</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Create a new password"
                  placeholderTextColor={theme.muted}
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              {/* Confirm Password */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.muted }]}>Confirm Password</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.bg,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm the new password"
                  placeholderTextColor={theme.muted}
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              {/* Error banner */}
              {error ? (
                <View
                  style={[
                    styles.banner,
                    { backgroundColor: theme.isDark ? '#2D1414' : '#fef2f2', borderColor: theme.danger, flexDirection: 'row', alignItems: 'center' },
                  ]}
                >
                  <Icon name="alert-circle-outline" size={16} color={theme.danger} style={{ marginRight: 8 }} />
                  <Text style={[styles.bannerText, { color: theme.danger, flex: 1 }]}>
                    {error}
                  </Text>
                </View>
              ) : null}

              {/* Success banner */}
              {message ? (
                <View
                  style={[
                    styles.banner,
                    { backgroundColor: theme.isDark ? '#142D1E' : '#f0fdf4', borderColor: theme.success, flexDirection: 'row', alignItems: 'center' },
                  ]}
                >
                  <Icon name="check-circle-outline" size={16} color={theme.success} style={{ marginRight: 8 }} />
                  <Text style={[styles.bannerText, { color: theme.success, flex: 1 }]}>
                    {message}
                  </Text>
                </View>
              ) : null}

              {/* Update Password button */}
              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  {
                    borderColor: theme.primary,
                    backgroundColor: theme.card,
                    opacity: pressed || isBusy ? 0.85 : 1,
                  },
                ]}
                onPress={resetPassword}
                disabled={isBusy}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="lock-check-outline" size={20} color={theme.primary} style={{ marginRight: 8 }} />
                  <Text style={[styles.secondaryButtonText, { color: theme.primary }]}>
                    {isBusy ? 'Updating\u2026' : 'Update Password'}
                  </Text>
                </View>
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [styles.backLink, { opacity: pressed ? 0.6 : 1 }]}
              onPress={() => navigation.navigate('Login')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="arrow-left" size={16} color={theme.muted} style={{ marginRight: 6 }} />
                <Text style={[styles.backLinkText, { color: theme.muted }]}>
                  Back to Login
                </Text>
              </View>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },
  animatedWrapper: {
    flex: 1,
  },

  // ── Header ──────────────────────────────────────────────────
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  iconEmoji: {
    fontSize: 34,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    paddingHorizontal: 8,
  },

  // ── Card ─────────────────────────────────────────────────────
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },

  // ── Fields ───────────────────────────────────────────────────
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 15,
  },

  // ── Primary button ────────────────────────────────────────────
  primaryButton: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // ── OTP display card ──────────────────────────────────────────
  otpCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  otpTitle: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  otpCode: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: 6,
  },
  otpHint: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ── Banners ───────────────────────────────────────────────────
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },

  // ── Secondary / outlined button ───────────────────────────────
  secondaryButton: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // ── Back link ─────────────────────────────────────────────────
  backLink: {
    marginTop: 24,
    alignItems: 'center',
    paddingVertical: 8,
  },
  backLinkText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default ForgotPasswordScreen;
