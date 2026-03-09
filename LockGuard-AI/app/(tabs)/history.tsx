import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSecurity, SecurityEvent } from '@/lib/SecurityContext';

type FilterType = 'all' | 'safe' | 'suspicious' | 'alert';

function EventCard({ event, onAcknowledge }: { event: SecurityEvent; onAcknowledge: (id: string) => void }) {
  const statusColor = event.status === 'safe' ? Colors.safe : event.status === 'alert' ? Colors.danger : Colors.warning;
  const statusBg = event.status === 'safe' ? Colors.safeDim : event.status === 'alert' ? Colors.dangerDim : Colors.warningDim;
  const iconName = event.status === 'safe' ? 'shield-checkmark' : event.status === 'alert' ? 'warning' : 'alert-circle';

  return (
    <View style={styles.eventCard}>
      <View style={styles.eventHeader}>
        <View style={[styles.eventIconBg, { backgroundColor: statusBg }]}>
          <Ionicons name={iconName as any} size={18} color={statusColor} />
        </View>
        <View style={styles.eventHeaderInfo}>
          <Text style={styles.eventType}>{event.eventType}</Text>
          <Text style={styles.eventTime}>{event.date} at {event.time}</Text>
        </View>
        <View style={[styles.threatPill, { backgroundColor: statusBg }]}>
          <Text style={[styles.threatPillText, { color: statusColor }]}>{event.threatLevel}</Text>
        </View>
      </View>

      <View style={styles.eventDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Confidence</Text>
          <Text style={[styles.detailValue, { color: statusColor }]}>{event.confidence}%</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Action</Text>
          <Text style={styles.detailValue}>{event.suggestedAction}</Text>
        </View>
      </View>

      {!event.acknowledged && event.status !== 'safe' && (
        <Pressable
          style={({ pressed }) => [styles.ackButton, pressed && styles.pressed]}
          onPress={() => onAcknowledge(event.id)}
        >
          <Ionicons name="checkmark" size={16} color="#FFF" />
          <Text style={styles.ackButtonText}>Acknowledge</Text>
        </Pressable>
      )}

      {event.acknowledged && (
        <View style={styles.ackBadge}>
          <Ionicons name="checkmark-done" size={14} color={Colors.safe} />
          <Text style={styles.ackBadgeText}>Acknowledged</Text>
        </View>
      )}
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { events, acknowledgeEvent } = useSecurity();
  const [filter, setFilter] = useState<FilterType>('all');

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  const filteredEvents = filter === 'all' ? events : events.filter(e => e.status === filter);

  const handleAcknowledge = (id: string) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    acknowledgeEvent(id);
  };

  const filters: { label: string; value: FilterType; color: string }[] = [
    { label: 'All', value: 'all', color: Colors.info },
    { label: 'Safe', value: 'safe', color: Colors.safe },
    { label: 'Suspicious', value: 'suspicious', color: Colors.warning },
    { label: 'Alert', value: 'alert', color: Colors.danger },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPadding + 16 }]}>
      <Text style={styles.pageTitle}>EVENT HISTORY</Text>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f.value}
            style={[
              styles.filterChip,
              filter === f.value && { backgroundColor: f.color + '22', borderColor: f.color },
            ]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[
              styles.filterChipText,
              filter === f.value && { color: f.color },
            ]}>{f.label}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EventCard event={item} onAcknowledge={handleAcknowledge} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={filteredEvents.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No events found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },
  pageTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    letterSpacing: 2,
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
  },
  listContent: {
    paddingBottom: 100,
  },
  eventCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  eventIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventHeaderInfo: {
    flex: 1,
  },
  eventType: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  eventTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginTop: 2,
  },
  threatPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  threatPillText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  eventDetails: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  ackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.info,
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 12,
  },
  ackButtonText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFF',
  },
  ackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 10,
  },
  ackBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.safe,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});
