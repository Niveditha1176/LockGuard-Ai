import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSecurity, SecurityEvent } from '@/lib/SecurityContext';

function ThreatIndicator({ level }: { level: string }) {
  const color = level === 'CRITICAL' ? Colors.danger : level === 'HIGH' ? Colors.orange : level === 'MEDIUM' ? Colors.warning : Colors.safe;
  const bg = level === 'CRITICAL' ? Colors.dangerDim : level === 'HIGH' ? Colors.orangeDim : level === 'MEDIUM' ? Colors.warningDim : Colors.safeDim;
  return (
    <View style={[styles.threatBadge, { backgroundColor: bg }]}>
      <Text style={[styles.threatBadgeText, { color }]}>{level}</Text>
    </View>
  );
}

function LivePulse() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.liveDot, style]} />
  );
}

export default function LiveScreen() {
  const insets = useSafeAreaInsets();
  const { events, acknowledgeEvent, securityStatus } = useSecurity();
  const [selectedEventId, setSelectedEventId] = React.useState<string>(events[0]?.id || '');
  const selectedEvent = events.find(e => e.id === selectedEventId) || events[0];

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  const handleAcknowledge = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (selectedEvent) {
      acknowledgeEvent(selectedEvent.id);
    }
  };

  const handleSelectEvent = (event: SecurityEvent) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedEventId(event.id);
  };

  const statusColor = selectedEvent?.status === 'safe' ? Colors.safe : selectedEvent?.status === 'alert' ? Colors.danger : Colors.warning;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTopPadding + 16, paddingBottom: 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.pageTitle}>LIVE EVENT STATUS</Text>
        <View style={styles.liveIndicator}>
          <LivePulse />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {selectedEvent && (
        <View style={[styles.mainCard, { borderColor: statusColor, borderWidth: 1 }]}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Event Type</Text>
            <Text style={styles.fieldValue}>{selectedEvent.eventType}</Text>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Threat Level</Text>
            <ThreatIndicator level={selectedEvent.threatLevel} />
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Confidence</Text>
            <View style={styles.confidenceRow}>
              <View style={styles.confidenceBarBg}>
                <View style={[styles.confidenceBarFill, { width: `${selectedEvent.confidence}%`, backgroundColor: statusColor }]} />
              </View>
              <Text style={[styles.confidenceValue, { color: statusColor }]}>{selectedEvent.confidence}%</Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Time</Text>
            <Text style={styles.fieldValue}>{selectedEvent.time}</Text>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Suggested Action</Text>
            <Text style={[styles.fieldValue, { color: Colors.warning }]}>{selectedEvent.suggestedAction}</Text>
          </View>

          {!selectedEvent.acknowledged && (
            <Pressable
              style={({ pressed }) => [styles.acknowledgeButton, pressed && styles.pressed]}
              onPress={handleAcknowledge}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text style={styles.acknowledgeText}>Acknowledge</Text>
            </Pressable>
          )}

          {selectedEvent.acknowledged && (
            <View style={styles.acknowledgedBadge}>
              <Ionicons name="checkmark-done" size={18} color={Colors.safe} />
              <Text style={styles.acknowledgedText}>Acknowledged</Text>
            </View>
          )}
        </View>
      )}

      <Text style={styles.recentTitle}>Recent Events</Text>
      {events.slice(0, 5).map((event) => (
        <Pressable
          key={event.id}
          style={({ pressed }) => [
            styles.eventItem,
            selectedEvent?.id === event.id && styles.eventItemActive,
            pressed && styles.pressed,
          ]}
          onPress={() => handleSelectEvent(event)}
        >
          <View style={[styles.eventDot, {
            backgroundColor: event.status === 'safe' ? Colors.safe : event.status === 'alert' ? Colors.danger : Colors.warning,
          }]} />
          <View style={styles.eventItemContent}>
            <Text style={styles.eventItemType}>{event.eventType}</Text>
            <Text style={styles.eventItemTime}>{event.date} - {event.time}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
        </Pressable>
      ))}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    letterSpacing: 2,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.dangerDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
  },
  liveText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: Colors.danger,
    letterSpacing: 1,
  },
  mainCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  fieldGroup: {
    paddingVertical: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldValue: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  cardDivider: {
    height: 1,
    backgroundColor: Colors.surfaceBorder,
    marginVertical: 12,
  },
  threatBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  threatBadgeText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  confidenceBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceBorder,
    borderRadius: 4,
    overflow: 'hidden',
  },
  confidenceBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  confidenceValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  acknowledgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.info,
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 20,
  },
  acknowledgeText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFF',
  },
  acknowledgedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 16,
    paddingVertical: 10,
    backgroundColor: Colors.safeDim,
    borderRadius: 10,
  },
  acknowledgedText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.safe,
  },
  recentTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  eventItemActive: {
    borderColor: Colors.info,
  },
  eventDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  eventItemContent: {
    flex: 1,
  },
  eventItemType: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  eventItemTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});
