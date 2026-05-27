import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

export default function ProgressInsightsScreen() {
  const { colors, roadmaps } = useAppContext();

  const completedRoadmaps = roadmaps.filter((r) => r.progress === 100);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <FlatList
        data={roadmaps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="playlist-check" size={22} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>{roadmaps.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rutas creadas</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="crown" size={22} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>{completedRoadmaps.length}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rutas completadas</Text>
              </View>
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Estado de tus Rutas</Text>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="map-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Aún no tienes rutas de aprendizaje.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.roadmapCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconWrap, { backgroundColor: colors.surfaceAlt }]}>
                <MaterialCommunityIcons name="map-check" size={20} color={colors.primary} />
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.cardProgress, { color: colors.primary }]}>{item.progress}%</Text>
              </View>
            </View>
            <View style={[styles.barTrack, { backgroundColor: colors.progressTrack }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${item.progress || 0}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
            <Text style={[styles.barLabel, { color: colors.textTertiary }]}>
              {item.milestones?.filter((m) => m.status === 'done').length || 0} de {item.milestones?.length || 0} hitos
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  roadmapCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
    marginRight: 12,
  },
  cardProgress: {
    fontSize: 16,
    fontWeight: '800',
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  barLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
});
