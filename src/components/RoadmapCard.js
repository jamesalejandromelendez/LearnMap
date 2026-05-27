import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useAppContext } from '../context/AppContext';
import ProgressBar from './ProgressBar';

export default function RoadmapCard({ roadmap, onPress }) {
  const { colors } = useAppContext();

  const nextMilestone = roadmap.milestones?.find(
    (item) => item.status === 'in-progress' || item.status === 'pending',
  );

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface },
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.badges}>
        <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]}>
            {roadmap.tags?.[0] ?? 'General'}
          </Text>
        </View>
        {roadmap.tags?.[1] && (
          <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
            <Text style={[styles.badgeTextSecondary, { color: colors.textSecondary }]}>
              {roadmap.tags[1]}
            </Text>
          </View>
        )}
      </View>
      <Text style={[styles.cardTitle, { color: colors.text }]}>{roadmap.title}</Text>
      <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
        {roadmap.subtitle}
      </Text>
      <ProgressBar
        progress={roadmap.progress}
        trackColor={colors.progressTrack}
        fillColor={colors.primary}
      />
      <View style={styles.footer}>
        <Text style={[styles.progressLabel, { color: colors.primary }]}>
          {roadmap.progress}% completado
        </Text>
        <Text style={[styles.nextStep, { color: colors.text }]}>
          Siguiente: {nextMilestone?.label ?? 'Revisión'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 18,
    elevation: 8,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  badges: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  badge: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  badgeText: {
    fontWeight: '700',
    fontSize: 12,
  },
  badgeTextSecondary: {
    fontWeight: '700',
    fontSize: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
  },
  footer: {
    marginTop: 14,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  nextStep: {
    fontSize: 14,
    fontWeight: '600',
  },
});
