import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  LayoutAnimation, Linking, Alert, Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';

const STATUS_CONFIG = {
  done: {
    icon: 'check-circle',
    color: '#34D399',
    bgColor: '#ECFDF5',
    label: 'Completado',
  },
  'in-progress': {
    icon: 'progress-check',
    color: '#5B57FF',
    bgColor: '#EEF2FF',
    label: 'En progreso',
  },
  pending: {
    icon: 'circle-outline',
    color: '#C4C7D5',
    bgColor: '#F7F8FF',
    label: 'Pendiente',
  },
};

function AccordionMilestone({
  milestone, index, isLast, isExpanded,
  onToggleExpand, onToggleStatus, colors, roadmapTitle,
}) {
  const config = STATUS_CONFIG[milestone.status] || STATUS_CONFIG.pending;

  function handleYoutubeSearch(conceptName) {
    const query = `${roadmapTitle} ${conceptName} tutorial español`;
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    Linking.openURL(url);
  }

  return (
    <View style={styles.milestoneWrapper}>
      <View style={styles.milestoneRow}>
        <View style={styles.timelineCol}>
          <TouchableOpacity
            onPress={() => onToggleStatus(index)}
            style={[styles.nodeTouchable, { backgroundColor: config.bgColor, borderColor: config.color }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialCommunityIcons name={config.icon} size={18} color={config.color} />
          </TouchableOpacity>
          {!isLast && <View style={[styles.line, { backgroundColor: colors.milestoneLine }]} />}
        </View>

        <TouchableOpacity
          style={[styles.milestoneCard, { backgroundColor: colors.surface }]}
          onPress={() => onToggleExpand(index)}
          activeOpacity={0.7}
        >
          <View style={styles.milestoneHeader}>
            <View style={styles.milestoneInfo}>
              <View style={styles.milestoneTopRow}>
                <Text style={[styles.milestoneIndex, { color: colors.textTertiary }]}>
                  Paso {index + 1}
                </Text>
                <View style={[styles.statusPill, { backgroundColor: config.bgColor }]}>
                  <Text style={[styles.statusPillText, { color: config.color }]}>{config.label}</Text>
                </View>
              </View>
              <Text style={[styles.milestoneLabel, { color: colors.text }]}>{milestone.label}</Text>
            </View>
            <MaterialCommunityIcons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textTertiary}
            />
          </View>

          {isExpanded && (
            <View style={[styles.expandedContent, { borderTopColor: colors.border }]}>
              {milestone.keyConcepts && milestone.keyConcepts.length > 0 ? (
                <View style={styles.conceptsSection}>
                  <Text style={[styles.conceptsTitle, { color: colors.textSecondary }]}>
                    <MaterialCommunityIcons name="lightbulb-outline" size={14} color={colors.primary} />
                    {'  '}Conceptos clave a estudiar
                  </Text>
                  {milestone.keyConcepts.map((item, i) => {
                    const concept = typeof item === 'string' ? item : item.concept;
                    const description = typeof item === 'string' ? null : item.brief_description;
                    return (
                      <View key={i} style={styles.conceptRow}>
                        <View style={[styles.conceptBullet, { backgroundColor: colors.primary }]} />
                        <View style={styles.conceptContent}>
                          <View style={styles.conceptTitleRow}>
                            <Text style={[styles.conceptTitle, { color: colors.text }]}>{concept}</Text>
                            <TouchableOpacity
                              onPress={() => handleYoutubeSearch(concept)}
                              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                              <MaterialCommunityIcons name="youtube" size={18} color="#FF0000" />
                            </TouchableOpacity>
                          </View>
                          {description ? (
                            <Text style={[styles.conceptDescription, { color: colors.textTertiary }]}>
                              {description}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={[styles.noConcepts, { color: colors.textTertiary }]}>
                  Sin conceptos específicos para este paso.
                </Text>
              )}

              <TouchableOpacity
                style={[
                  styles.statusToggle,
                  { backgroundColor: milestone.status === 'done' ? colors.surfaceAlt : colors.primary },
                ]}
                onPress={() => onToggleStatus(index)}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons
                  name={milestone.status === 'done' ? 'refresh' : 'check-bold'}
                  size={16}
                  color={milestone.status === 'done' ? colors.primary : '#FFFFFF'}
                />
                <Text
                  style={[
                    styles.statusToggleText,
                    { color: milestone.status === 'done' ? colors.primary : '#FFFFFF' },
                  ]}
                >
                  {milestone.status === 'done'
                    ? 'Marcar como pendiente'
                    : 'Marcar como completado'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function RoadmapDetailScreen({ route, navigation }) {
  const { colors, deleteRoadmap } = useAppContext();
  const insets = useSafeAreaInsets();
  const { roadmap } = route.params ?? {};
  const scrollRef = useRef(null);

  const [expandedIndex, setExpandedIndex] = useState(null);
  const [milestones, setMilestones] = useState(
    () => (roadmap?.milestones || []).map((m) => ({ ...m })),
  );

  const completedCount = milestones.filter((m) => m.status === 'done').length;
  const totalCount = milestones.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  function toggleExpand(index) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex((prev) => (prev === index ? null : index));
  }

  function toggleStatus(index) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMilestones((prev) =>
      prev.map((m, i) =>
        i === index
          ? { ...m, status: m.status === 'done' ? 'pending' : 'done' }
          : m,
      ),
    );
  }

  function handleFinalEvaluation() {
    const topic = roadmap.tags?.[0] || roadmap.title || 'General';
    navigation.navigate('Evaluation', { topic, roadmapId: roadmap.id });
  }

  function handleDelete() {
    const confirmar = async () => {
      try {
        await deleteRoadmap(roadmap.id);
        navigation.goBack();
      } catch {
        Alert.alert('Error', 'No se pudo eliminar la ruta.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('¿Estás seguro de eliminar esta ruta de aprendizaje? Esta acción no se puede deshacer.')) {
        confirmar();
      }
      return;
    }

    Alert.alert(
      'Eliminar ruta',
      '¿Estás seguro de eliminar esta ruta de aprendizaje? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: confirmar },
      ],
    );
  }

  useEffect(() => {
    if (allDone && scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 400);
    }
  }, [allDone]);

  if (!roadmap) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.textTertiary} />
        <Text style={[styles.errorText, { color: colors.textTertiary }]}>No se encontraron datos de la ruta.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          allDone && { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { backgroundColor: colors.surface }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.badges}>
              {roadmap.tags?.map((tag, i) => (
                <View
                  key={i}
                  style={[
                    i === 0 ? styles.badgePrimary : styles.badgeSecondary,
                    { backgroundColor: i === 0 ? colors.primaryLight : colors.badgeBg },
                  ]}
                >
                  <Text style={{
                    color: i === 0 ? colors.primary : colors.textSecondary,
                    fontWeight: '700',
                    fontSize: 12,
                  }}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
            <TouchableOpacity
              onPress={handleDelete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.deleteHeaderBtn}
            >
              <MaterialCommunityIcons name="delete-outline" size={22} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.headerTitle, { color: colors.text }]}>{roadmap.title}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{roadmap.subtitle}</Text>

          <View style={styles.progressRow}>
            <View style={[styles.progressTrack, { backgroundColor: colors.progressTrack }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${roadmap.progress ?? 0}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: colors.primary }]}>
              {roadmap.progress ?? 0}%
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Hoja de ruta</Text>
          {totalCount > 0 && (
            <View style={[styles.completionBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.completionBadgeText, { color: colors.primary }]}>
                {completedCount}/{totalCount}
              </Text>
            </View>
          )}
        </View>

        {totalCount > 0 && (
          <View style={styles.completionBar}>
            <View style={[styles.completionTrack, { backgroundColor: colors.progressTrack }]}>
              <View
                style={[
                  styles.completionFill,
                  {
                    width: `${(completedCount / totalCount) * 100}%`,
                    backgroundColor: allDone ? '#34D399' : colors.primary,
                  },
                ]}
              />
            </View>
            <Text style={[styles.completionLabel, { color: colors.textTertiary }]}>
              {completedCount} de {totalCount} completados
            </Text>
          </View>
        )}

        {milestones.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="map-marker-off-outline" size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Aún no hay pasos definidos para esta ruta.
            </Text>
          </View>
        ) : (
          <View style={styles.timeline}>
            {milestones.map((milestone, index) => (
              <AccordionMilestone
                key={`${milestone.label}-${index}`}
                milestone={milestone}
                index={index}
                isLast={index === milestones.length - 1}
                isExpanded={expandedIndex === index}
                onToggleExpand={toggleExpand}
                onToggleStatus={toggleStatus}
                colors={colors}
                roadmapTitle={roadmap.title}
              />
            ))}
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {allDone && (
        <View
          style={[
            styles.floatingSection,
            {
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + 8,
            },
          ]}
        >
          <View style={[styles.floatingDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity
            style={[styles.evalButton, { backgroundColor: colors.primary }]}
            onPress={handleFinalEvaluation}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="school" size={22} color="#FFFFFF" />
            <Text style={styles.evalButtonText}>Realizar Evaluación Final</Text>
            <MaterialCommunityIcons name="arrow-right-circle" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  header: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 4,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  badges: {
    flexDirection: 'row',
    flex: 1,
    flexWrap: 'wrap',
  },
  deleteHeaderBtn: {
    padding: 4,
    marginLeft: 8,
  },
  badgePrimary: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  badgeSecondary: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressText: {
    fontSize: 15,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  completionBadge: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  completionBadgeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  completionBar: {
    marginBottom: 16,
  },
  completionTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 6,
  },
  completionFill: {
    height: '100%',
    borderRadius: 999,
  },
  completionLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  timeline: {
    paddingLeft: 4,
  },
  milestoneWrapper: {
    marginBottom: 4,
  },
  milestoneRow: {
    flexDirection: 'row',
  },
  timelineCol: {
    width: 40,
    alignItems: 'center',
  },
  nodeTouchable: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 30,
  },
  milestoneCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    marginLeft: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  milestoneInfo: {
    flex: 1,
    marginRight: 12,
  },
  milestoneTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  milestoneIndex: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusPill: {
    borderRadius: 999,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  milestoneLabel: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  expandedContent: {
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 14,
  },
  conceptsSection: {
    marginBottom: 14,
  },
  conceptsTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  conceptRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingLeft: 4,
  },
  conceptBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 8,
    marginRight: 12,
  },
  conceptContent: {
    flex: 1,
  },
  conceptTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  conceptTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 2,
    flexShrink: 1,
  },
  conceptDescription: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  noConcepts: {
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: 14,
  },
  statusToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  statusToggleText: {
    fontSize: 14,
    fontWeight: '700',
  },
  floatingSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  floatingDivider: {
    height: 1,
    marginBottom: 12,
  },
  evalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 24,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 24,
    elevation: 10,
  },
  evalButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
});
