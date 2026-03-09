import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSecurity } from '@/lib/SecurityContext';

function StatusIcon({ status }: { status: string }) {
  if (status === 'safe') return <Ionicons name="shield-checkmark" size={32} color={Colors.safe} />;
  if (status === 'alert') return <Ionicons name="warning" size={32} color={Colors.danger} />;
  return <Ionicons name="alert-circle" size={32} color={Colors.warning} />;
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { securityStatus, mode, lastEvent, isConnected } = useSecurity();

  const statusColor = securityStatus === 'safe' ? Colors.safe : securityStatus === 'alert' ? Colors.danger : Colors.warning;
  const statusBg = securityStatus === 'safe' ? Colors.safeDim : securityStatus === 'alert' ? Colors.dangerDim : Colors.warningDim;
  const statusText = securityStatus === 'safe' ? 'SAFE' : securityStatus === 'alert' ? 'ALERT' : 'SUSPICIOUS';
  const modeText = mode === 'home' ? 'HOME MODE' : mode === 'away' ? 'AWAY MODE' : 'AUTO MODE';

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  const handleAction = (action: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (action === 'live') router.push('/(tabs)/live');
    if (action === 'history') router.push('/(tabs)/history');
    if (action === 'settings') router.push('/(tabs)/settings');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTopPadding + 16, paddingBottom: 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>DASHBOARD</Text>

      <View style={[styles.statusCard, { borderColor: statusColor, borderWidth: 1 }]}>
        <View style={[styles.statusIconContainer, { backgroundColor: statusBg }]}>
          <StatusIcon status={securityStatus} />
        </View>
        <View style={styles.statusInfo}>
          <Text style={styles.statusLabel}>Security Status</Text>
          <Text style={[styles.statusValue, { color: statusColor }]}>{statusText}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Ionicons name="navigate" size={20} color={Colors.info} />
          <Text style={styles.infoLabel}>Mode</Text>
          <Text style={styles.infoValue}>{modeText}</Text>
        </View>
        <View style={styles.infoCard}>
          <Ionicons name="hardware-chip" size={20} color={Colors.orange} />
          <Text style={styles.infoLabel}>Device</Text>
          <Text style={[styles.infoValue, { color: isConnected ? Colors.safe : Colors.danger }]}>
            {isConnected ? 'Active' : 'Offline'}
          </Text>
        </View>
      </View>

      {lastEvent && (
        <View style={styles.eventCard}>
          <Text style={styles.sectionTitle}>Last Event</Text>
          <View style={styles.eventRow}>
            <Text style={styles.eventLabel}>Type</Text>
            <Text style={styles.eventValue}>{lastEvent.eventType}</Text>
          </View>
          <View style={styles.eventDivider} />
          <View style={styles.eventRow}>
            <Text style={styles.eventLabel}>Time</Text>
            <Text style={styles.eventValue}>{lastEvent.time}</Text>
          </View>
          {lastEvent.status !== 'safe' && (
            <>
              <View style={styles.eventDivider} />
              <View style={styles.eventRow}>
                <Text style={styles.eventLabel}>Risk Score</Text>
                <Text style={[styles.eventValue, { color: Colors.warning }]}>{lastEvent.confidence}%</Text>
              </View>
            </>
          )}
        </View>
      )}

      <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 12, paddingHorizontal: 0 }]}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        <Pressable
          style={({ pressed }) => [styles.actionButton, { backgroundColor: Colors.infoDim }, pressed && styles.pressed]}
          onPress={() => handleAction('live')}
        >
          <Ionicons name="flash" size={24} color={Colors.info} />
          <Text style={styles.actionText}>Live Monitor</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.actionButton, { backgroundColor: Colors.orangeDim }, pressed && styles.pressed]}
          onPress={() => handleAction('history')}
        >
          <Ionicons name="time" size={24} color={Colors.orange} />
          <Text style={styles.actionText}>History</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.actionButton, { backgroundColor: '#1a1a2e' }, pressed && styles.pressed]}
          onPress={() => handleAction('settings')}
        >
          <Ionicons name="swap-horizontal" size={24} color={Colors.accent} />
          <Text style={styles.actionText}>Change Mode</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.actionButton, { backgroundColor: Colors.surfaceLight }, pressed && styles.pressed]}
          onPress={() => handleAction('settings')}
        >
          <Ionicons name="settings" size={24} color={Colors.textSecondary} />
          <Text style={styles.actionText}>Settings</Text>
        </Pressable>
      </View>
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
    marginBottom: 20,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    marginBottom: 16,
  },
  statusIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  eventCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventLabel: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  eventValue: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  eventDivider: {
    height: 1,
    backgroundColor: Colors.surfaceBorder,
    marginVertical: 10,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 14,
    padding: 18,
    gap: 8,
    alignItems: 'center',
  },
  actionText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
});
