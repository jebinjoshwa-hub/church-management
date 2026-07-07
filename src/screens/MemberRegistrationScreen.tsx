import React, { useRef, useState } from 'react';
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

const MemberRegistrationScreen = ({ navigation }: any) => {
  const theme = getTheme(useColorScheme() === 'dark');
  const { registerMember } = useAuth();

  // Step state
  const [currentStep, setCurrentStep] = useState(1); // Steps: 1, 2, 3

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [churchName, setChurchName] = useState('');
  const [familyHeadName, setFamilyHeadName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [proofDocument, setProofDocument] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Animations
  const stepAnim = useRef(new Animated.Value(0)).current;

  const animateStepTransition = (nextStep: number) => {
    Animated.sequence([
      Animated.timing(stepAnim, { toValue: -10, duration: 150, useNativeDriver: true }),
      Animated.timing(stepAnim, { toValue: 10, duration: 0, useNativeDriver: true }),
    ]).start(() => {
      setCurrentStep(nextStep);
      Animated.timing(stepAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start();
    });
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!fullName.trim() || !email.trim() || !mobileNumber.trim() || !password.trim()) {
        setError('Please complete all personal info fields.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (currentStep === 2) {
      if (!address.trim() || !churchName.trim() || !familyHeadName.trim() || !relationship.trim()) {
        setError('Please complete all church and family details.');
        return;
      }
    }
    setError('');
    animateStepTransition(currentStep + 1);
  };

  const handlePrevStep = () => {
    setError('');
    animateStepTransition(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (!profilePhoto.trim() || !proofDocument.trim()) {
      setError('Please provide paths or URLs for both files.');
      return;
    }

    setIsSubmitting(true);
    const result = await registerMember({
      fullName,
      email,
      mobileNumber,
      address,
      churchName,
      familyHeadName,
      relationship,
      profilePhoto,
      proofDocument,
      password,
      confirmPassword,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      Alert.alert('Registration blocked', result.message);
      return;
    }

    setError('');
    Alert.alert('Registration submitted', `${result.message}\n\nUser ID: ${result.userId}`);
    navigation.navigate('Login', {
      prefillUserId: result.userId,
      message: 'Your member account is pending approval.',
    });
  };

  // Mock Upload Handlers to populate fields with nice placeholders for demo
  const selectMockPhoto = () => {
    setProfilePhoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200');
    setError('');
  };

  const selectMockDoc = () => {
    setProofDocument('/docs/id_proof_verify_copy.pdf');
    setError('');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.kicker, { color: theme.secondary }]}>Join the Fellowship</Text>
            <Text style={[styles.title, { color: theme.text }]}>Create Account</Text>
            <Text style={[styles.subtitle, { color: theme.muted }]}>
              Submit details to register as a local church member.
            </Text>
          </View>

          {/* Progress Bar & Steps Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.stepsTextRow}>
              <Text style={[styles.stepText, currentStep === 1 && { color: theme.primary }]}>1. Account</Text>
              <Text style={[styles.stepText, currentStep === 2 && { color: theme.primary }]}>2. Church</Text>
              <Text style={[styles.stepText, currentStep === 3 && { color: theme.primary }]}>3. Uploads</Text>
            </View>
            <View style={[styles.progressBarTrack, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    backgroundColor: theme.primary,
                    width: currentStep === 1 ? '33%' : currentStep === 2 ? '66%' : '100%',
                  },
                ]}
              />
            </View>
          </View>

          {/* Error Message */}
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: theme.danger + '10' }]}>
              <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
            </View>
          ) : null}

          {/* Form Content Card */}
          <Animated.View
            style={[
              styles.formCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                transform: [{ translateX: stepAnim }],
              },
            ]}
          >
            {currentStep === 1 && (
              <View>
                <Text style={[styles.stepHeading, { color: theme.text }]}>Step 1: Account Credentials</Text>
                
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Enter your full name"
                    placeholderTextColor={theme.muted}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Email Address</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="name@example.com"
                    placeholderTextColor={theme.muted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Mobile Number</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={mobileNumber}
                    onChangeText={setMobileNumber}
                    placeholder="+1 (555) 000-0000"
                    placeholderTextColor={theme.muted}
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Password</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Create a password"
                    placeholderTextColor={theme.muted}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Confirm Password</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm your password"
                    placeholderTextColor={theme.muted}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                </View>

                <Pressable style={[styles.toggleRow, { flexDirection: 'row', alignItems: 'center' }]} onPress={() => setShowPassword(!showPassword)}>
                  <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={16} color={theme.primary} style={{ marginRight: 6 }} />
                  <Text style={[styles.toggleText, { color: theme.primary }]}>
                    {showPassword ? 'Hide password fields' : 'Show password fields'}
                  </Text>
                </Pressable>
              </View>
            )}

            {currentStep === 2 && (
              <View>
                <Text style={[styles.stepHeading, { color: theme.text }]}>Step 2: Fellowship Details</Text>
                
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Residential Address</Text>
                  <TextInput
                    style={[styles.input, styles.multilineInput, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={address}
                    onChangeText={setAddress}
                    placeholder="Enter street, city, postal code"
                    placeholderTextColor={theme.muted}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Church Branch</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={churchName}
                    onChangeText={setChurchName}
                    placeholder="Grace Community Church, Hope Fellowship, etc."
                    placeholderTextColor={theme.muted}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Family Head / Sponsor Member</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={familyHeadName}
                    onChangeText={setFamilyHeadName}
                    placeholder="Name of family head or reference member"
                    placeholderTextColor={theme.muted}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Relationship to Family Head</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={relationship}
                    onChangeText={setRelationship}
                    placeholder="Self, Son, Spouse, Daughter, etc."
                    placeholderTextColor={theme.muted}
                  />
                </View>
              </View>
            )}

            {currentStep === 3 && (
              <View>
                <Text style={[styles.stepHeading, { color: theme.text }]}>Step 3: Verification Uploads</Text>
                <Text style={[styles.stepDesc, { color: theme.muted }]}>
                  Upload digital copies of your profile picture and identification document.
                </Text>

                {/* Profile Photo Upload card */}
                <Text style={[styles.uploadSectionTitle, { color: theme.text }]}>Profile Image</Text>
                <Pressable
                  style={[
                    styles.uploadCard,
                    {
                      backgroundColor: theme.cardAlt,
                      borderColor: profilePhoto ? theme.success : theme.border,
                    },
                  ]}
                  onPress={selectMockPhoto}
                >
                  <View style={[styles.uploadIconContainer, { backgroundColor: theme.primarySoft }]}>
                    <Icon name={profilePhoto ? 'check-circle' : 'account'} size={22} color={profilePhoto ? theme.success : theme.primary} />
                  </View>
                  <View style={styles.uploadCardTexts}>
                    <Text style={[styles.uploadCardTitle, { color: theme.text }]}>
                      {profilePhoto ? 'Photo Attached' : 'Select Profile Photo'}
                    </Text>
                    <Text style={[styles.uploadCardSubtitle, { color: theme.muted }]} numberOfLines={1}>
                      {profilePhoto ? profilePhoto : 'Tap to upload high quality portrait'}
                    </Text>
                  </View>
                  <Text style={[styles.uploadButtonLabel, { color: theme.primary }]}>
                    {profilePhoto ? 'Change' : 'Upload'}
                  </Text>
                </Pressable>

                {/* ID Proof Card */}
                <Text style={[styles.uploadSectionTitle, { color: theme.text }]}>Verification Document</Text>
                <Pressable
                  style={[
                    styles.uploadCard,
                    {
                      backgroundColor: theme.cardAlt,
                      borderColor: proofDocument ? theme.success : theme.border,
                    },
                  ]}
                  onPress={selectMockDoc}
                >
                  <View style={[styles.uploadIconContainer, { backgroundColor: theme.secondarySoft }]}>
                    <Icon name={proofDocument ? 'file-document' : 'folder-open'} size={22} color={proofDocument ? theme.success : theme.secondary} />
                  </View>
                  <View style={styles.uploadCardTexts}>
                    <Text style={[styles.uploadCardTitle, { color: theme.text }]}>
                      {proofDocument ? 'Document Attached' : 'Sponsor / ID Document'}
                    </Text>
                    <Text style={[styles.uploadCardSubtitle, { color: theme.muted }]} numberOfLines={1}>
                      {proofDocument ? proofDocument : 'Tap to attach PDF or photo proof'}
                    </Text>
                  </View>
                  <Text style={[styles.uploadButtonLabel, { color: theme.secondary }]}>
                    {proofDocument ? 'Change' : 'Attach'}
                  </Text>
                </Pressable>

                <View style={styles.spacer} />
              </View>
            )}

            {/* Action buttons */}
            <View style={styles.buttonsRow}>
              {currentStep > 1 ? (
                <Pressable
                  style={[styles.backButton, { borderColor: theme.border }]}
                  onPress={handlePrevStep}
                  disabled={isSubmitting}
                >
                  <Text style={[styles.backButtonText, { color: theme.text }]}>Back</Text>
                </Pressable>
              ) : (
                <Pressable
                  style={[styles.backButton, { borderColor: theme.border }]}
                  onPress={() => navigation.navigate('Login')}
                >
                  <Text style={[styles.backButtonText, { color: theme.text }]}>Cancel</Text>
                </Pressable>
              )}

              {currentStep < 3 ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.nextButton,
                    { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 },
                  ]}
                  onPress={handleNextStep}
                >
                  <Text style={styles.nextButtonText}>Continue</Text>
                </Pressable>
              ) : (
                <Pressable
                  style={({ pressed }) => [
                    styles.nextButton,
                    { backgroundColor: theme.success, opacity: pressed || isSubmitting ? 0.9 : 1 },
                  ]}
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                >
                  <Text style={styles.nextButtonText}>{isSubmitting ? 'Registering...' : 'Register'}</Text>
                </Pressable>
              )}
            </View>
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
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 24,
  },
  stepsTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94a3b8',
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  errorBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  formCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    // Premium shadow
    shadowColor: '#1e293b',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  stepHeading: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 20,
    letterSpacing: -0.2,
  },
  stepDesc: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '600',
  },
  multilineInput: {
    height: 84,
    paddingTop: 14,
  },
  toggleRow: {
    marginTop: 4,
    marginBottom: 8,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '800',
  },
  uploadSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    marginBottom: 18,
  },
  uploadIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  uploadIconEmoji: {
    fontSize: 20,
  },
  uploadCardTexts: {
    flex: 1,
    marginRight: 8,
  },
  uploadCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  uploadCardSubtitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  uploadButtonLabel: {
    fontSize: 13,
    fontWeight: '900',
    paddingHorizontal: 8,
  },
  spacer: {
    height: 8,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  backButton: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '800',
  },
  nextButton: {
    flex: 2,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});

export default MemberRegistrationScreen;

