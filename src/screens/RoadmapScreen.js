import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, StyleSheet,
  ActivityIndicator, TouchableOpacity, Keyboard, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import RoadmapCard from '../components/RoadmapCard';

export default function RoadmapScreen({ navigation, route }) {
  const { colors, roadmaps, addRoadmap } = useAppContext();
  const [topic, setTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const generatingRef = useRef(false);

  useEffect(() => {
    const searchTopic = route.params?.searchTopic;
    if (searchTopic) {
      setTopic(searchTopic);
    }
  }, [route.params?.searchTopic]);

  async function handleGenerate() {
    const trimmed = topic.trim();
    if (!trimmed || generating || generatingRef.current) return;
    generatingRef.current = true;
    Keyboard.dismiss();
    setGenerating(true);
    try {
      const newRoadmap = await addRoadmap(trimmed);
      setTopic('');
      Alert.alert('Listo', 'Ruta generada con éxito');
      navigation.navigate('RoadmapDetail', { roadmap: newRoadmap });
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo generar la ruta. Intenta con otro tema.');
    } finally {
      setGenerating(false);
      generatingRef.current = false;
    }
  }

  function mapToMilestones(steps) {
    return steps.map((step) => ({
      label: step.label,
      status: step.completed ? 'done' : 'pending',
      keyConcepts: step.keyConcepts || [],
    }));
  }

  return (
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Explora itinerarios diseñados para estudiantes autodidactas.
      </Text>

      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            topic.trim() && { borderColor: colors.primary },
          ]}
          placeholder="¿Qué quieres aprender hoy?"
          placeholderTextColor={colors.textTertiary}
          value={topic}
          onChangeText={setTopic}
          onSubmitEditing={handleGenerate}
          returnKeyType="go"
          editable={!generating}
        />
        <TouchableOpacity
          style={[
            styles.generateBtn,
            { backgroundColor: colors.primary },
            generating && styles.generateBtnDisabled,
          ]}
          onPress={handleGenerate}
          activeOpacity={0.8}
          disabled={generating}
        >
          {generating ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.generateBtnText}>Generar Ruta con IA</Text>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={roadmaps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const roadmap = {
            ...item,
            milestones: item.milestones || mapToMilestones(item.steps),
          };
          return (
            <RoadmapCard
              roadmap={roadmap}
              onPress={() => navigation.navigate('RoadmapDetail', { roadmap })}
            />
          );
        }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  inputRow: {
    marginBottom: 24,
  },
  input: {
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    borderWidth: 2,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  generateBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#5B57FF',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 6,
  },
  generateBtnDisabled: {
    opacity: 0.7,
  },
  generateBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  list: {
    paddingBottom: 24,
  },
});
