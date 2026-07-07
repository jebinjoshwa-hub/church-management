import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';

const LogoutAction = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const { logout } = useAuth();
  const [visible, setVisible] = useState(false);
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const dialogScale = useRef(new Animated.Value(0.96)).current;
  const accentSurfaceColor = theme.isDark ? '#3f1d24' : '#fee2e2';
  const iconBadgeStyle = useMemo(() => [styles.iconBadge, { backgroundColor: accentSurfaceColor }], [accentSurfaceColor]);
  const dialogIconStyle = useMemo(() => [styles.dialogIcon, { backgroundColor: accentSurfaceColor }], [accentSurfaceColor]);

  useEffect(() => {
    if (!visible) {
      backdropOpacity.setValue(0);
      dialogScale.setValue(0.96);
      return;
    }

    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(dialogScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 18,
        bounciness: 6,
      }),
    ]).start();
  }, [backdropOpacity, dialogScale, visible]);

  const openModal = () => setVisible(true);

  const closeModal = () => setVisible(false);

  const confirmLogout = async () => {
    setVisible(false);
    await logout();
    Alert.alert('Logged out successfully.');
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.launchButton, { backgroundColor: theme.card, borderColor: theme.danger }]}
        activeOpacity={0.86}
        onPress={openModal}
      >
        <View style={iconBadgeStyle}>
          <Text style={[styles.iconText, { color: theme.danger }]}>⏻</Text>
        </View>
        <View style={styles.buttonCopy}>
          <Text style={[styles.buttonTitle, { color: theme.danger }]}>Logout</Text>
          <Text style={[styles.buttonSubtitle, { color: theme.muted }]}>Sign out of the current session.</Text>
        </View>
        <Text style={[styles.chevron, { color: theme.danger }]}>{'>'}</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="none" onRequestClose={closeModal}>
        <View style={styles.modalRoot}>
          <Animated.View
            pointerEvents="none"
            style={[styles.backdrop, { opacity: backdropOpacity }]}
          />
          <Pressable style={styles.overlayPressable} onPress={closeModal} />

          <View style={styles.modalCenter}>
            <Animated.View
              style={[
                styles.dialog,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  transform: [{ scale: dialogScale }],
                },
              ]}
            >
              <View style={dialogIconStyle}>
                <Text style={[styles.dialogIconText, { color: theme.danger }]}>⏻</Text>
              </View>
              <Text style={[styles.dialogTitle, { color: theme.text }]}>Logout</Text>
              <Text style={[styles.dialogMessage, { color: theme.muted }]}>Are you sure you want to logout?</Text>

              <View style={styles.dialogActions}>
                <TouchableOpacity
                  style={[styles.dialogButton, styles.cancelButton, { borderColor: theme.border, backgroundColor: theme.bg }]}
                  activeOpacity={0.86}
                  onPress={closeModal}
                >
                  <Text style={[styles.cancelText, { color: theme.text }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.dialogButton, styles.logoutButton]}
                  activeOpacity={0.86}
                  onPress={confirmLogout}
                >
                  <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  launchButton: {
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 24,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 18,
    fontWeight: '900',
  },
  buttonCopy: {
    flex: 1,
    minWidth: 0,
  },
  buttonTitle: {
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 2,
  },
  buttonSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  chevron: {
    fontSize: 18,
    fontWeight: '900',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
  },
  overlayPressable: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  dialogIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  dialogIconText: {
    fontSize: 24,
    fontWeight: '900',
  },
  dialogTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 6,
  },
  dialogMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: 10,
  },
  dialogButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cancelButton: {},
  logoutButton: {
    backgroundColor: '#dc2626',
    borderWidth: 1,
    borderColor: '#dc2626',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '900',
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
});

export default LogoutAction;
