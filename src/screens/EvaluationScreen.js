import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, LayoutAnimation,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

const PASS_THRESHOLD = 4;

function formatDate() {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const d = new Date();
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function ProgressDots({ total, current, colors }) {
  return (
    <View style={styles.dotsRow}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor: i === current
                ? colors.primary
                : i < current
                  ? colors.primaryLight
                  : colors.progressTrack,
              width: i === current ? 28 : 10,
            },
          ]}
        />
      ))}
    </View>
  );
}

function QuestionCard({ question, index, selectedOption, onSelect, showResults, colors }) {
  const isCorrectMode = showResults && selectedOption !== undefined;

  return (
    <View style={[styles.questionCard, { backgroundColor: colors.surface }]}>
      <View style={styles.questionHeader}>
        <View style={[styles.questionBadge, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.questionBadgeText, { color: colors.primary }]}>
            {index + 1}
          </Text>
        </View>
        <Text style={[styles.questionLabel, { color: colors.textTertiary }]}>
          Pregunta {index + 1} de {question.total}
        </Text>
      </View>

      <Text style={[styles.questionText, { color: colors.text }]}>
        {question.question}
      </Text>

      {question.code_snippet ? (
        <View style={styles.codeBlock}>
          <Text style={styles.codeText}>{question.code_snippet}</Text>
        </View>
      ) : null}

      {question.options.map((option, oIndex) => {
        const isSelected = selectedOption === oIndex;
        const isCorrectAnswer = oIndex === question.correctAnswer;
        const isWrongSelection = isSelected && !isCorrectAnswer;

        let borderColor = colors.border;
        let bgColor = 'transparent';
        let icon = null;

        if (isCorrectMode) {
          if (isCorrectAnswer) {
            borderColor = '#34D399';
            bgColor = colors.successBg;
            icon = <MaterialCommunityIcons name="check-circle" size={18} color="#34D399" />;
          } else if (isWrongSelection) {
            borderColor = '#EF4444';
            bgColor = colors.errorBg;
            icon = <MaterialCommunityIcons name="close-circle" size={18} color="#EF4444" />;
          }
        } else if (isSelected) {
          borderColor = colors.primary;
          bgColor = colors.primaryLight;
        }

        return (
          <TouchableOpacity
            key={oIndex}
            style={[styles.optionRow, { borderColor, backgroundColor: bgColor || 'transparent' }]}
            onPress={() => onSelect?.(question.id, oIndex)}
            activeOpacity={0.7}
            disabled={!!showResults}
          >
            <View
              style={[
                styles.radio,
                { borderColor: isSelected || isCorrectAnswer ? colors.primary : colors.textTertiary },
                isSelected && { backgroundColor: isCorrectMode && isWrongSelection ? '#EF4444' : colors.primary },
              ]}
            >
              {isSelected && !isCorrectMode && <View style={styles.radioInner} />}
              {isCorrectAnswer && isCorrectMode && (
                <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
              )}
            </View>
            <Text
              style={[
                styles.optionText,
                { color: colors.text },
                (isSelected || isCorrectAnswer) && { fontWeight: '700' },
              ]}
            >
              {option}
            </Text>
            {icon && <View style={{ marginLeft: 8 }}>{icon}</View>}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function EvaluationScreen({ route, navigation }) {
  const { colors, saveEvaluation, updateRoadmapProgress, generateEval } = useAppContext();
  const { topic, roadmapId } = route.params ?? { topic: 'General' };

  const [phase, setPhase] = useState('loading');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(null);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  const fetchQuestions = useCallback(async () => {
    setPhase('loading');
    setError(null);
    setAnswers({});
    setCurrentIndex(0);
    setScore(null);
    try {
      const data = await generateEval(topic);
      setQuestions(data);
      setPhase('active');
    } catch (e) {
      setError(e.message || 'Error al generar la evaluación.');
      setPhase('error');
    }
  }, [topic]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  function selectAnswer(questionId, optionIndex) {
    if (phase !== 'active') return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function goToQuestion(index) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCurrentIndex(index);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function handleSubmit() {
    const correct = questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctAnswer ? 1 : 0);
    }, 0);

    setScore(correct);
    setPhase('done');

    if (correct >= PASS_THRESHOLD) {
      const entry = {
        id: `eval-${Date.now()}`,
        title: `Evaluación: ${topic}`,
        date: formatDate(),
        score: `${correct}/${questions.length}`,
        note: '¡Aprobado! Dominas los conceptos clave.',
      };
      saveEvaluation(entry);
      if (roadmapId) {
        updateRoadmapProgress(roadmapId, 100);
      }
    }
  }

  function handleRetry() {
    fetchQuestions();
  }

  function handleGoToNotebook() {
    navigation.getParent()?.navigate('Notebook');
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === questions.length;
  const isLastQuestion = currentIndex === questions.length - 1;

  if (phase === 'loading') {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Generando Examen
        </Text>
      </View>
    );
  }

  if (phase === 'error') {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="alert-circle-outline" size={52} color={colors.textTertiary} />
        <Text style={[styles.errorTitle, { color: colors.text }]}>Error al generar</Text>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>{error}</Text>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleRetry}
        >
          <MaterialCommunityIcons name="refresh" size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Intentar de nuevo</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === 'done') {
    const passed = score >= PASS_THRESHOLD;

    return (
      <ScrollView
        style={[styles.screen, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
      >
        <View style={[styles.resultBanner, { backgroundColor: passed ? colors.successBg : colors.errorBg }]}>
          <MaterialCommunityIcons
            name={passed ? 'trophy' : 'school-outline'}
            size={40}
            color={passed ? '#34D399' : '#EF4444'}
          />
          <View style={styles.resultBannerText}>
            <Text style={[styles.resultBannerTitle, { color: passed ? '#065F46' : '#991B1B' }]}>
              {passed ? '¡Aprobado!' : 'Sigue practicando'}
            </Text>
            <Text style={[styles.resultBannerScore, { color: passed ? '#34D399' : '#EF4444' }]}>
              {score} / {questions.length}
            </Text>
          </View>
        </View>

        <Text style={[styles.reviewTitle, { color: colors.text }]}>Revisión de respuestas</Text>

        {questions.map((q, qIndex) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correctAnswer;
          const notAnswered = selected === undefined;

          return (
            <View key={q.id} style={[styles.reviewCard, { backgroundColor: colors.surface }]}>
              <View style={styles.reviewCardHeader}>
                <Text style={[styles.reviewCardNumber, { color: colors.primary }]}>
                  Pregunta {qIndex + 1}
                </Text>
                <View
                  style={[
                    styles.reviewBadge,
                    {
                      backgroundColor: notAnswered
                        ? colors.border
                        : isCorrect
                          ? colors.successBg
                          : colors.errorBg,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={notAnswered ? 'minus' : isCorrect ? 'check' : 'close'}
                    size={14}
                    color={notAnswered ? colors.textTertiary : isCorrect ? '#34D399' : '#EF4444'}
                  />
                  <Text
                    style={[
                      styles.reviewBadgeText,
                      {
                        color: notAnswered
                          ? colors.textTertiary
                          : isCorrect
                            ? '#34D399'
                            : '#EF4444',
                      },
                    ]}
                  >
                    {notAnswered ? 'Sin responder' : isCorrect ? 'Correcto' : 'Incorrecto'}
                  </Text>
                </View>
              </View>

              <Text style={[styles.reviewQuestion, { color: colors.text }]}>{q.question}</Text>

              {q.options.map((option, oIndex) => {
                const isSelected = selected === oIndex;
                const isCorrectAnswer = oIndex === q.correctAnswer;

                let borderColor = colors.border;
                let bgColor = 'transparent';
                let icon = null;
                let labelStyle = { color: colors.text };

                if (isCorrectAnswer) {
                  borderColor = '#34D399';
                  bgColor = colors.successBg;
                  icon = (
                    <View style={[styles.reviewIconCircle, { backgroundColor: '#34D399' }]}>
                      <MaterialCommunityIcons name="check" size={12} color="#FFFFFF" />
                    </View>
                  );
                  labelStyle = { color: '#065F46', fontWeight: '700' };
                } else if (isSelected && !isCorrectAnswer) {
                  borderColor = '#EF4444';
                  bgColor = colors.errorBg;
                  icon = (
                    <View style={[styles.reviewIconCircle, { backgroundColor: '#EF4444' }]}>
                      <MaterialCommunityIcons name="close" size={12} color="#FFFFFF" />
                    </View>
                  );
                  labelStyle = { color: '#991B1B', fontWeight: '700' };
                }

                return (
                  <View
                    key={oIndex}
                    style={[styles.reviewOption, { borderColor, backgroundColor: bgColor || 'transparent' }]}
                  >
                    {icon}
                    <Text style={[styles.reviewOptionText, labelStyle]}>{option}</Text>
                    {isCorrectAnswer && (
                      <Text style={[styles.correctLabel, { color: '#34D399' }]}>Respuesta correcta</Text>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}

        <View style={styles.resultActions}>
          {passed ? (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={handleGoToNotebook}
            >
              <MaterialCommunityIcons name="book-open-page-variant" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Ir al Notebook</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={handleRetry}
            >
              <MaterialCommunityIcons name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Reintentar con nuevas preguntas</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.secondaryButton]}
            onPress={() => navigation.popToTop()}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.primary }]}>
              Volver a rutas
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { backgroundColor: colors.background }]}>
        <Text style={[styles.topBarLabel, { color: colors.textSecondary }]}>
          Pregunta {currentIndex + 1} de {questions.length}
        </Text>
        <ProgressDots total={questions.length} current={currentIndex} colors={colors} />
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.questionContent}
        showsVerticalScrollIndicator={false}
      >
        {currentQuestion && (
          <QuestionCard
            question={{ ...currentQuestion, total: questions.length }}
            index={currentIndex}
            selectedOption={answers[currentQuestion.id]}
            onSelect={selectAnswer}
            colors={colors}
          />
        )}
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={styles.bottomBarRow}>
          <TouchableOpacity
            style={[styles.navButton, { opacity: currentIndex === 0 ? 0.4 : 1 }]}
            onPress={() => goToQuestion(currentIndex - 1)}
            disabled={currentIndex === 0}
          >
            <MaterialCommunityIcons name="chevron-left" size={22} color={colors.primary} />
            <Text style={[styles.navButtonText, { color: colors.primary }]}>Anterior</Text>
          </TouchableOpacity>

          <Text style={[styles.answeredCount, { color: colors.textTertiary }]}>
            {answeredCount}/{questions.length} respondidas
          </Text>

          {isLastQuestion ? (
            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: allAnswered ? colors.primary : colors.textTertiary },
              ]}
              onPress={handleSubmit}
              disabled={!allAnswered}
              activeOpacity={0.85}
            >
              <Text style={styles.submitButtonText}>Enviar</Text>
              <MaterialCommunityIcons name="send" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.navButton, { opacity: answers[currentQuestion?.id] !== undefined ? 1 : 0.4 }]}
              onPress={() => goToQuestion(currentIndex + 1)}
              disabled={answers[currentQuestion?.id] === undefined}
            >
              <Text style={[styles.navButtonText, { color: colors.primary }]}>Siguiente</Text>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 20,
  },
  loadingSubtext: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },

  topBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  topBarLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 10,
    borderRadius: 5,
  },

  questionContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 100,
  },
  questionCard: {
    borderRadius: 24,
    padding: 22,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 4,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  questionBadgeText: {
    fontSize: 14,
    fontWeight: '800',
  },
  questionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  questionText: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 26,
    marginBottom: 20,
  },
  codeBlock: {
    backgroundColor: '#1E1E2E',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 20,
    color: '#CDD6F4',
  },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    lineHeight: 22,
  },

  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    paddingBottom: 28,
  },
  bottomBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  navButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  answeredCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },

  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    gap: 16,
  },
  resultBannerText: {
    flex: 1,
  },
  resultBannerTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  resultBannerScore: {
    fontSize: 32,
    fontWeight: '800',
  },

  reviewTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 16,
  },
  reviewCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewCardNumber: {
    fontSize: 13,
    fontWeight: '800',
  },
  reviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 10,
    gap: 4,
  },
  reviewBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  reviewQuestion: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 12,
  },
  reviewOption: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
    gap: 8,
  },
  reviewIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewOptionText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
  },
  correctLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  resultActions: {
    marginTop: 8,
    gap: 12,
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
});
