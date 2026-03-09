import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, Switch, TextInput, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSecurity, SecurityMode, SensitivityLevel } from '@/lib/SecurityContext';
import { router } from 'expo-router';

function CalibrationModal({ visible, step, onAdvance, onFinish, onClose }: {
  visible: boolean;
  step: number;
  onAdvance: () => void;
  onFinish: () => void;
  onClose: () => void;
}) {
  if (step >= 3) {
    return (
      <Modal visible={visible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconContainer}>
              <Ionicons name="checkmark-circle" size={56} color={Colors.safe} />
            </View>
            <Text style={styles.modalTitle}>Calibration Done</Text>
            <Text style={styles.modalSubtitle}>System ready for monitoring</Text>
            <Pressable
              style={({ pressed }) => [styles.modalButton, { backgroundColor: Colors.safe }, pressed && styles.pressed]}
              onPress={onFinish}
            >
              <Text style={styles.modalButtonText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    );
  }

  const steps = [
    { title: 'Step 1', desc: 'Turn the lock 5 times normally' },
    { title: 'Step 2', desc: 'Apply pressure to the lock handle' },
  ];

  const currentStep = steps[step - 1] || steps[0];

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Calibration Mode</Text>
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>{currentStep.title}</Text>
          </View>
          <Text style={styles.modalDesc}>{currentStep.desc}</Text>
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>Recording...</Text>
          </View>
          <View style={styles.modalButtonRow}>
            <Pressable
              style={({ pressed }) => [styles.modalButton, styles.modalButtonSecondary, pressed && styles.pressed]}
              onPress={onClose}
            >
              <Text style={[styles.modalButtonText, { color: Colors.textSecondary }]}>Cancel</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.modalButton, { backgroundColor: Colors.info }, pressed && styles.pressed]}
              onPress={onAdvance}
            >
              <Text style={styles.modalButtonText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function AddContactModal({ visible, onClose, onAdd }: {
  visible: boolean;
  onClose: () => void;
  onAdd: (name: string, phone: string) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleAdd = () => {
    if (name.trim() && phone.trim()) {
      onAdd(name.trim(), phone.trim());
      setName('');
      setPhone('');
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Add Trusted Contact</Text>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor={Colors.textMuted}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor={Colors.textMuted}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <View style={styles.modalButtonRow}>
            <Pressable
              style={({ pressed }) => [styles.modalButton, styles.modalButtonSecondary, pressed && styles.pressed]}
              onPress={onClose}
            >
              <Text style={[styles.modalButtonText, { color: Colors.textSecondary }]}>Cancel</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.modalButton, { backgroundColor: Colors.info }, pressed && styles.pressed]}
              onPress={handleAdd}
            >
              <Text style={styles.modalButtonText}>Add</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    mode, setMode, sensitivity, setSensitivity,
    isCalibrating, calibrationStep, startCalibration, advanceCalibration, finishCalibration,
    trustedContacts, addTrustedContact, removeTrustedContact,
    disconnectDevice, chipId, signalStatus,
  } = useSecurity();

  const [showAddContact, setShowAddContact] = useState(false);
  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  const handleModeChange = (newMode: SecurityMode) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setMode(newMode);
  };

  const handleSensitivityChange = (level: SensitivityLevel) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSensitivity(level);
  };

  const handleDisconnect = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    disconnectDevice();
    router.replace('/');
  };

  const handleStartCalibration = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    startCalibration();
  };

  const handleRemoveContact = (id: string) => {
    if (Platform.OS === 'web') {
      removeTrustedContact(id);
    } else {
      Alert.alert('Remove Contact', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeTrustedContact(id) },
      ]);
    }
  };

  const modes: { label: string; value: SecurityMode; icon: string }[] = [
    { label: 'Home Mode', value: 'home', icon: 'home' },
    { label: 'Away Mode', value: 'away', icon: 'airplane' },
    { label: 'Auto Mode', value: 'auto', icon: 'sync' },
  ];

  const sensitivities: { label: string; value: SensitivityLevel; color: string }[] = [
    { label: 'Low', value: 'low', color: Colors.safe },
    { label: 'Medium', value: 'medium', color: Colors.warning },
    { label: 'High', value: 'high', color: Colors.danger },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTopPadding + 16, paddingBottom: 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>SETTINGS</Text>

      <Text style={styles.sectionTitle}>Security Mode</Text>
      <View style={styles.section}>
        {modes.map((m) => (
          <Pressable
            key={m.value}
            style={[styles.modeRow, mode === m.value && styles.modeRowActive]}
            onPress={() => handleModeChange(m.value)}
          >
            <Ionicons name={m.icon as any} size={20} color={mode === m.value ? Colors.info : Colors.textMuted} />
            <Text style={[styles.modeLabel, mode === m.value && { color: Colors.text }]}>{m.label}</Text>
            <View style={[styles.radioOuter, mode === m.value && styles.radioOuterActive]}>
              {mode === m.value && <View style={styles.radioInner} />}
            </View>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Sensitivity</Text>
      <View style={styles.sensitivityRow}>
        {sensitivities.map((s) => (
          <Pressable
            key={s.value}
            style={[
              styles.sensitivityButton,
              sensitivity === s.value && { backgroundColor: s.color + '22', borderColor: s.color },
            ]}
            onPress={() => handleSensitivityChange(s.value)}
          >
            <Text style={[
              styles.sensitivityText,
              sensitivity === s.value && { color: s.color },
            ]}>{s.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Calibration</Text>
      <View style={styles.section}>
        <Pressable
          style={({ pressed }) => [styles.calibrationButton, pressed && styles.pressed]}
          onPress={handleStartCalibration}
        >
          <Ionicons name="pulse" size={22} color={Colors.orange} />
          <View style={styles.calibrationInfo}>
            <Text style={styles.calibrationLabel}>Device Calibration</Text>
            <Text style={styles.calibrationDesc}>Train the AI sensor baseline</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Trusted Contacts</Text>
      <View style={styles.section}>
        {trustedContacts.map((contact) => (
          <View key={contact.id} style={styles.contactRow}>
            <View style={styles.contactIcon}>
              <Ionicons name="person" size={18} color={Colors.info} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <Pressable onPress={() => handleRemoveContact(contact.id)}>
              <Ionicons name="close-circle" size={22} color={Colors.danger} />
            </Pressable>
          </View>
        ))}
        <Pressable
          style={({ pressed }) => [styles.addContactButton, pressed && styles.pressed]}
          onPress={() => setShowAddContact(true)}
        >
          <Ionicons name="add-circle" size={20} color={Colors.info} />
          <Text style={styles.addContactText}>Add Contact</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Device Settings</Text>
      <View style={styles.section}>
        <View style={styles.deviceRow}>
          <Text style={styles.deviceLabel}>Chip ID</Text>
          <Text style={styles.deviceValue}>{chipId}</Text>
        </View>
        <View style={styles.deviceDivider} />
        <View style={styles.deviceRow}>
          <Text style={styles.deviceLabel}>Signal</Text>
          <Text style={[styles.deviceValue, { color: Colors.safe }]}>{signalStatus}</Text>
        </View>
        <View style={styles.deviceDivider} />
        <Pressable
          style={({ pressed }) => [styles.disconnectButton, pressed && styles.pressed]}
          onPress={handleDisconnect}
        >
          <Ionicons name="power" size={18} color={Colors.danger} />
          <Text style={styles.disconnectText}>Disconnect Device</Text>
        </Pressable>
      </View>

      <CalibrationModal
        visible={isCalibrating}
        step={calibrationStep}
        onAdvance={advanceCalibration}
        onFinish={finishCalibration}
        onClose={finishCalibration}
      />

      <AddContactModal
        visible={showAddContact}
        onClose={() => setShowAddContact(false)}
        onAdd={addTrustedContact}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  pageTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    letterSpacing: 2,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 20,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  modeRowActive: {
    backgroundColor: Colors.infoDim + '33',
  },
  modeLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.info,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.info,
  },
  sensitivityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sensitivityButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  sensitivityText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textMuted,
  },
  calibrationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  calibrationInfo: {
    flex: 1,
  },
  calibrationLabel: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  calibrationDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginTop: 2,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.infoDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  contactPhone: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  addContactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 8,
  },
  addContactText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.info,
  },
  deviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
  },
  deviceLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  deviceValue: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  deviceDivider: {
    height: 1,
    backgroundColor: Colors.surfaceBorder,
  },
  disconnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
  },
  disconnectText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  modalIconContainer: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  stepBadge: {
    backgroundColor: Colors.infoDim,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  stepBadgeText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.info,
  },
  modalDesc: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.danger,
  },
  recordingText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.danger,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalButtonSecondary: {
    backgroundColor: Colors.surfaceLight,
  },
  modalButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFF',
  },
  input: {
    width: '100%',
    backgroundColor: Colors.surfaceLight,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});
