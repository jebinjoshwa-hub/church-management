import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import Icon from '../components/AnimatedIcon';

const { width: SCREEN_W } = Dimensions.get('window');

/* ── Premium palette ── */
const P = {
  bgTop:       '#0F0C29',
  bgMid:       '#1B1545',
  bgBottom:    '#24243E',
  accent:      '#F7B731',
  accentGlow:  '#FFCF48',
  accentMuted: '#F7B73125',
  white:       '#FFFFFF',
  offWhite:    '#F8F9FD',
  glass:       'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.15)',
  cardBg:      '#FFFFFF',
  textWhite:   '#FFFFFF',
  textLight:   '#C8C5E2',
  textMuted:   '#8B87A8',
  textDark:    '#1C1835',
  inputBg:     '#F3F4F8',
  inputBorder: '#E4E6EF',
  focusBorder: '#F7B731',
  focusBg:     '#FFFBF0',
  danger:      '#FF4757',
  dangerBg:    '#FFF0F0',
  sky:         '#0EA5E9',
  emerald:     '#10B981',
  purple:      '#8B5CF6',
  orb1:        '#6C5CE7',
  orb2:        '#F7B731',
  orb3:        '#0EA5E9',
};

/* ── Animated floating orb ── */
const FloatingOrb = ({ size, color, startX, startY, delay }: any) => {
  const anim = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, { toValue: 1, duration: 1200, delay, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 4000 + delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 4000 + delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, [anim, fadeIn, delay]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 12] });
  const scale = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.15, 1] });

  return (
    <Animated.View style={{
      position: 'absolute', left: startX, top: startY,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color,
      opacity: fadeIn,
      transform: [{ translateY }, { translateX }, { scale }],
    }} />
  );
};

/* ── Pulsing logo ring ── */
const PulseRing = ({ delay }: { delay: number }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.8, duration: 1800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.5, duration: 0, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, [scale, opacity, delay]);

  return (
    <Animated.View style={{
      position: 'absolute',
      width: 80, height: 80, borderRadius: 40,
      borderWidth: 2, borderColor: P.accentGlow,
      opacity, transform: [{ scale }],
    }} />
  );
};

const LoginScreen = ({ navigation }: any) => {
  const { login } = useAuth();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idFocused, setIdFocused] = useState(false);
  const [pwFocused, setPwFocused] = useState(false);

  /* entry animations */
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-30)).current;
  const cardFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(60)).current;
  const demoFade = useRef(new Animated.Value(0)).current;
  const demoSlide = useRef(new Animated.Value(40)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.parallel([
        Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(headerSlide, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(cardFade, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(cardSlide, { toValue: 0, tension: 40, friction: 8, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(demoFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(demoSlide, { toValue: 0, tension: 50, friction: 9, useNativeDriver: true }),
      ]),
    ]).start();
  }, [headerFade, headerSlide, cardFade, cardSlide, demoFade, demoSlide]);

  const animatePress = () => {
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    animatePress();
    if (!userId.trim() || !password.trim()) { setError('Please fill in all fields.'); return; }
    setError('');
    setIsSubmitting(true);
    const result = await login(userId.trim(), password);
    setIsSubmitting(false);
    if (!result.ok) { setError(result.message); Alert.alert('Login blocked', result.message); }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={P.bgTop} translucent />

      {/* ── Decorative background orbs ── */}
      <FloatingOrb size={140} color={P.orb1 + '20'} startX={-40} startY={60} delay={0} />
      <FloatingOrb size={100} color={P.orb2 + '18'} startX={SCREEN_W - 80} startY={120} delay={600} />
      <FloatingOrb size={80} color={P.orb3 + '15'} startX={40} startY={SCREEN_W + 60} delay={300} />
      <FloatingOrb size={60} color={P.orb1 + '12'} startX={SCREEN_W - 100} startY={SCREEN_W + 200} delay={900} />

      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            {/* ── Animated Header ── */}
            <Animated.View style={[styles.headerSection, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
              <View style={styles.logoWrap}>
                <PulseRing delay={0} />
                <PulseRing delay={900} />
                <View style={styles.logoCircle}>
                  <Icon name="church" size={32} color={P.accent} />
                </View>
              </View>
              <Text style={styles.headerGreeting}>Welcome Back! 👋</Text>
              <Text style={styles.headerBrand}>FaithConnect</Text>
              <Text style={styles.headerSub}>Church Branch Management System</Text>
            </Animated.View>

            {/* ── Main Sign-In Card ── */}
            <Animated.View style={[styles.card, { opacity: cardFade, transform: [{ translateY: cardSlide }] }]}>
              {/* gold top strip */}
              <View style={styles.cardStrip} />

              <View style={styles.cardBody}>
                <View style={styles.cardTitleRow}>
                  <View style={styles.cardBadge}>
                    <Icon name="login" size={18} color={P.accent} />
                  </View>
                  <View>
                    <Text style={styles.cardTitle}>Sign In</Text>
                    <Text style={styles.cardSubtitle}>Access your dashboard</Text>
                  </View>
                </View>

                {error ? (
                  <View style={styles.errorBox}>
                    <Icon name="alert-circle-outline" size={16} color={P.danger} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                {/* User ID */}
                <View style={styles.fieldWrap}>
                  <Text style={styles.label}>USER ID</Text>
                  <View style={[styles.inputRow, idFocused && styles.inputRowFocused]}>
                    <View style={[styles.inputIconWrap, idFocused && { backgroundColor: P.accentMuted }]}>
                      <Icon name="account-outline" size={18} color={idFocused ? P.accent : P.textMuted} />
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder="admin, REP-1001, or MBR-1001"
                      placeholderTextColor={P.textMuted}
                      value={userId}
                      onChangeText={setUserId}
                      onFocus={() => setIdFocused(true)}
                      onBlur={() => setIdFocused(false)}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                {/* Password */}
                <View style={styles.fieldWrap}>
                  <Text style={styles.label}>PASSWORD</Text>
                  <View style={[styles.inputRow, pwFocused && styles.inputRowFocused]}>
                    <View style={[styles.inputIconWrap, pwFocused && { backgroundColor: P.accentMuted }]}>
                      <Icon name="lock-outline" size={18} color={pwFocused ? P.accent : P.textMuted} />
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your password"
                      placeholderTextColor={P.textMuted}
                      value={password}
                      onChangeText={setPassword}
                      onFocus={() => setPwFocused(true)}
                      onBlur={() => setPwFocused(false)}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn} activeOpacity={0.6}>
                      <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={P.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Sign In Button */}
                <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                  <Pressable
                    style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.9 }]}
                    onPress={handleLogin}
                    disabled={isSubmitting}
                  >
                    <View style={styles.btnGlow} />
                    {isSubmitting ? (
                      <Text style={styles.signInText}>Signing in...</Text>
                    ) : (
                      <View style={styles.signInInner}>
                        <Text style={styles.signInText}>Sign In</Text>
                        <View style={styles.btnArrow}>
                          <Icon name="arrow-right" size={16} color={P.textDark} />
                        </View>
                      </View>
                    )}
                  </Pressable>
                </Animated.View>

                {/* Links */}
                <View style={styles.linksRow}>
                  <TouchableOpacity onPress={() => navigation.navigate('RegisterMember')} activeOpacity={0.7}>
                    <Text style={styles.linkGold}>Create Account</Text>
                  </TouchableOpacity>
                  <View style={styles.linkDivider} />
                  <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} activeOpacity={0.7}>
                    <Text style={styles.linkMuted}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>

            {/* ── Demo Credentials ── */}
            <Animated.View style={[styles.demoCard, { opacity: demoFade, transform: [{ translateY: demoSlide }] }]}>
              <View style={styles.demoHead}>
                <View style={styles.demoBolt}>
                  <Icon name="lightning-bolt" size={14} color={P.accent} />
                </View>
                <Text style={styles.demoHeadText}>Quick Demo Accounts</Text>
              </View>
              {[
                { role: 'System Admin',          id: 'admin',    pw: 'admin123',  icon: 'shield-crown',  color: P.accent  },
                { role: 'Branch Representative',  id: 'REP-1001', pw: 'rep12345',  icon: 'account-tie',   color: P.sky     },
                { role: 'Approved Member',        id: 'MBR-1001', pw: 'member123', icon: 'account-check', color: P.emerald },
              ].map((c, i) => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.demoRow, i > 0 && styles.demoRowSep]}
                  onPress={() => { setUserId(c.id); setPassword(c.pw); }}
                  activeOpacity={0.65}
                >
                  <View style={[styles.demoIcon, { backgroundColor: c.color + '15' }]}>
                    <Icon name={c.icon} size={18} color={c.color} />
                  </View>
                  <View style={styles.demoInfo}>
                    <Text style={styles.demoRole}>{c.role}</Text>
                    <Text style={styles.demoCreds}>{c.id}  ·  {c.pw}</Text>
                  </View>
                  <View style={[styles.demoUse, { backgroundColor: c.color + '12' }]}>
                    <Icon name="arrow-right" size={14} color={c.color} />
                  </View>
                </TouchableOpacity>
              ))}
            </Animated.View>

            {/* ── Footer ── */}
            <View style={styles.footer}>
              <View style={styles.footerLine} />
              <Text style={styles.footerText}>Powered by FaithConnect</Text>
              <View style={styles.footerLine} />
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

/* ─────────── Styles ─────────── */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: P.bgTop },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: 22, paddingTop: Platform.OS === 'android' ? 48 : 16, paddingBottom: 40 },

  /* ── Header ── */
  headerSection: { alignItems: 'center', marginBottom: 28 },
  logoWrap: {
    width: 80, height: 80,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 18,
  },
  logoCircle: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: P.glass,
    borderWidth: 1.5, borderColor: P.glassBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  headerGreeting: { fontSize: 14, fontWeight: '500', color: P.textLight, marginBottom: 6 },
  headerBrand: { fontSize: 30, fontWeight: '900', color: P.white, letterSpacing: -0.5, marginBottom: 4 },
  headerSub: { fontSize: 13, fontWeight: '500', color: P.textLight, opacity: 0.7 },

  /* ── Main Card ── */
  card: {
    backgroundColor: P.cardBg,
    borderRadius: 24, overflow: 'hidden',
    marginBottom: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15, shadowRadius: 30, elevation: 12,
  },
  cardStrip: { height: 4, backgroundColor: P.accent },
  cardBody: { padding: 24 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 22, gap: 14 },
  cardBadge: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: P.accentMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  cardTitle: { fontSize: 20, fontWeight: '900', color: P.textDark },
  cardSubtitle: { fontSize: 12, fontWeight: '500', color: P.textMuted, marginTop: 1 },

  /* ── Error ── */
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: P.dangerBg, borderRadius: 12,
    borderWidth: 1, borderColor: '#FFD0D0',
    padding: 12, marginBottom: 16,
  },
  errorText: { fontSize: 13, fontWeight: '600', color: P.danger, flex: 1 },

  /* ── Fields ── */
  fieldWrap: { marginBottom: 18 },
  label: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2, color: P.textMuted, marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: P.inputBg, borderRadius: 14,
    height: 52, paddingRight: 6,
    borderWidth: 1.5, borderColor: P.inputBorder,
  },
  inputRowFocused: {
    borderColor: P.focusBorder, borderWidth: 2,
    backgroundColor: P.focusBg,
    shadowColor: P.accent, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 2,
  },
  inputIconWrap: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 8,
  },
  input: { flex: 1, fontSize: 14, fontWeight: '600', color: P.textDark, marginLeft: 8, paddingVertical: 0 },
  eyeBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  /* ── Sign In Button ── */
  signInBtn: {
    height: 54, borderRadius: 16,
    backgroundColor: P.accent,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 4, marginBottom: 18,
    overflow: 'hidden',
    shadowColor: P.accent, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
  },
  btnGlow: {
    ...StyleSheet.absoluteFill,
    backgroundColor: P.accentGlow,
    opacity: 0.3,
    borderRadius: 16,
  },
  signInInner: { flexDirection: 'row', alignItems: 'center', gap: 10, zIndex: 1 },
  signInText: { fontSize: 16, fontWeight: '900', color: P.textDark, letterSpacing: 0.3, zIndex: 1 },
  btnArrow: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },

  /* ── Links ── */
  linksRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  linkGold: { fontSize: 13, fontWeight: '700', color: P.accent },
  linkDivider: { width: 4, height: 4, borderRadius: 2, backgroundColor: P.inputBorder },
  linkMuted: { fontSize: 13, fontWeight: '600', color: P.textMuted },

  /* ── Demo Card (glass-style on dark bg) ── */
  demoCard: {
    backgroundColor: P.glass,
    borderWidth: 1, borderColor: P.glassBorder,
    borderRadius: 20, overflow: 'hidden',
    marginBottom: 16,
  },
  demoHead: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 18, paddingTop: 16, paddingBottom: 10,
  },
  demoBolt: {
    width: 26, height: 26, borderRadius: 8,
    backgroundColor: P.accentMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  demoHeadText: { fontSize: 14, fontWeight: '800', color: P.white },
  demoRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 14,
  },
  demoRowSep: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  demoIcon: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  demoInfo: { flex: 1 },
  demoRole: { fontSize: 13, fontWeight: '700', color: P.white, marginBottom: 2 },
  demoCreds: { fontSize: 11, fontWeight: '500', color: P.textLight },
  demoUse: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },

  /* ── Footer ── */
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 12, marginTop: 4, paddingBottom: 8,
  },
  footerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  footerText: { fontSize: 11, fontWeight: '500', color: P.textLight, opacity: 0.5 },
});

export default LoginScreen;
