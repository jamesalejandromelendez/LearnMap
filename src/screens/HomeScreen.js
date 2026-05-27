import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

const AI_RECOMMENDATIONS = [
  'Machine Learning',
  'React Native Avanzado',
  'DevOps y CI/CD',
  'Data Science con Python',
  'Arquitectura de Software',
  'Bases de Datos Modernas',
];

export default function HomeScreen({ navigation }) {
  const { colors, averageProgress, roadmaps, notes, lastRoadmap, recentRoadmaps } =
    useAppContext();

  const hasData = roadmaps.length > 0 || notes.length > 0;

  function handleContinueLearning() {
    if (!lastRoadmap) return;
    navigation.navigate('RoadmapTab', {
      screen: 'RoadmapDetail',
      params: { roadmap: lastRoadmap },
    });
  }

  function handleRoadmapPress(roadmap) {
    navigation.navigate('RoadmapTab', {
      screen: 'RoadmapDetail',
      params: { roadmap },
    });
  }

  function handleRecommendationPress(topic) {
    navigation.navigate('RoadmapTab', {
      screen: 'RoadmapList',
      params: { searchTopic: topic },
    });
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.greeting, { color: colors.text }]}>
          Bienvenido a LearnMap IA
        </Text>
        <Text style={[styles.subhead, { color: colors.textSecondary }]}>
          Tu asistente inteligente de aprendizaje
        </Text>

        {!hasData && (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
            <MaterialCommunityIcons name="compass" size={48} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              ¡Comienza tu aprendizaje!
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Crea tu primera ruta de aprendizaje o escribe tu primera nota para ver tu progreso aquí.
            </Text>
          </View>
        )}

        {lastRoadmap && hasData && (
          <TouchableOpacity
            style={[styles.continueCard, { backgroundColor: colors.surface }]}
            onPress={handleContinueLearning}
            activeOpacity={0.85}
          >
            <View style={styles.continueContent}>
              <View style={styles.continueIconWrap}>
                <MaterialCommunityIcons name="play-circle" size={28} color={colors.primary} />
              </View>
              <View style={styles.continueTextWrap}>
                <Text style={[styles.continueLabel, { color: colors.textSecondary }]}>
                  Continuar aprendiendo
                </Text>
                <Text style={[styles.continueTitle, { color: colors.text }]} numberOfLines={1}>
                  {lastRoadmap.title}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textTertiary} />
            </View>
            <View style={[styles.continueBar, { backgroundColor: colors.progressTrack }]}>
              <View
                style={[
                  styles.continueBarFill,
                  {
                    width: `${lastRoadmap.progress || 0}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
          </TouchableOpacity>
        )}

        {hasData && (
          <View style={styles.cardsRow}>
            <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
              <MaterialCommunityIcons name="trophy" size={22} color={colors.primary} />
              <Text style={[styles.metricValue, { color: colors.text }]}>
                {averageProgress}%
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                Progreso general
              </Text>
              <View style={[styles.metricBar, { backgroundColor: colors.progressTrack }]}>
                <View
                  style={[
                    styles.metricBarFill,
                    {
                      width: `${averageProgress}%`,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
            </View>
            <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
              <MaterialCommunityIcons name="book-open-page-variant" size={22} color={colors.primary} />
              <Text style={[styles.metricValue, { color: colors.text }]}>
                {notes.length}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                Notas guardadas
              </Text>
              <View style={[styles.metricBar, { backgroundColor: colors.progressTrack }]}>
                <View
                  style={[
                    styles.metricBarFill,
                    {
                      width: `${Math.min(notes.length * 20, 100)}%`,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        )}

        {recentRoadmaps.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Rutas recientes ({roadmaps.length})
            </Text>
            {recentRoadmaps.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.recentCard, { backgroundColor: colors.surface }]}
                onPress={() => handleRoadmapPress(r)}
                activeOpacity={0.8}
              >
                <View style={styles.recentInfo}>
                  <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                    {r.title}
                  </Text>
                  <Text style={[styles.recentProgress, { color: colors.primary }]}>
                    {r.progress}%
                  </Text>
                </View>
                <View style={[styles.recentBar, { backgroundColor: colors.progressTrack }]}>
                  <View
                    style={[
                      styles.recentBarFill,
                      {
                        width: `${r.progress || 0}%`,
                        backgroundColor: colors.primary,
                      },
                    ]}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recomendaciones IA
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSecondary }]}>
            Temas populares para explorar
          </Text>
          <View style={styles.chipsRow}>
            {AI_RECOMMENDATIONS.map((topic) => (
              <TouchableOpacity
                key={topic}
                style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => handleRecommendationPress(topic)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="lightbulb-outline" size={14} color={colors.primary} />
                <Text style={[styles.chipText, { color: colors.text }]}>{topic}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RoadmapTab')}
        >
          <MaterialCommunityIcons name="map-plus" size={20} color="#FFFFFF" />
          <Text style={styles.ctaText}>Generar nueva ruta</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  emptyState: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },
  subhead: {
    fontSize: 15,
    marginBottom: 20,
  },
  continueCard: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 20,
    elevation: 8,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  continueContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  continueIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  continueTextWrap: {
    flex: 1,
  },
  continueLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  continueTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  continueBar: {
    height: 4,
    borderRadius: 2,
    marginTop: 14,
    overflow: 'hidden',
  },
  continueBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    borderRadius: 24,
    padding: 18,
    elevation: 8,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  metricValue: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 10,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  metricBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 6,
  },
  metricBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  metricTrend: {
    fontSize: 11,
    fontWeight: '700',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 13,
    marginBottom: 14,
  },
  recentCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  recentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  recentName: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  recentProgress: {
    fontSize: 15,
    fontWeight: '800',
  },
  recentBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  recentBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    paddingVertical: 16,
    gap: 10,
    elevation: 8,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.25,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
