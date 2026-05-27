import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function LoginScreen() {
  const { colors, hasRegisteredUser, user, registerUser, loginUser, getSecurityData, verifyAnswer, updatePin } = useAppContext();
  const [showRecovery, setShowRecovery] = useState(false);
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [recoveryStep, setRecoveryStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [securityData, setSecurityData] = useState(null);

  useEffect(() => {
    getSecurityData().then(setSecurityData);
  }, [getSecurityData]);

  function resetForm() {
    setPin('');
    setConfirmPin('');
    setRecoveryAnswer('');
    setNewPin('');
    setConfirmNewPin('');
    setRecoveryStep(1);
  }

  function handleOpenRecovery() {
    setShowRecovery(true);
    resetForm();
  }

  function handleBackToLogin() {
    setShowRecovery(false);
    resetForm();
  }

  async function handleRegister() {
    if (!name.trim()) {
      Alert.alert('Nombre requerido', 'Ingresa tu nombre.');
      return;
    }
    if (!pin.trim() || pin.length < 4) {
      Alert.alert('PIN requerido', 'El PIN debe tener al menos 4 dígitos.');
      return;
    }
    if (pin !== confirmPin) {
      Alert.alert('PINs no coinciden', 'Verifica que ambos PINs sean iguales.');
      return;
    }
    if (!question.trim()) {
      Alert.alert('Pregunta requerida', 'Ingresa una pregunta de seguridad.');
      return;
    }
    if (!answer.trim()) {
      Alert.alert('Respuesta requerida', 'Ingresa la respuesta a la pregunta de seguridad.');
      return;
    }
    setLoading(true);
    try {
      await registerUser(name.trim(), pin, question.trim(), answer.trim());
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (!pin.trim() || pin.length < 4) {
      Alert.alert('PIN requerido', 'El PIN debe tener al menos 4 dígitos.');
      return;
    }
    setLoading(true);
    try {
      await loginUser(pin);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyAnswer() {
    if (!recoveryAnswer.trim()) {
      Alert.alert('Respuesta requerida', 'Ingresa la respuesta a la pregunta de seguridad.');
      return;
    }
    setLoading(true);
    try {
      const valid = await verifyAnswer(recoveryAnswer.trim());
      if (valid) {
        setRecoveryStep(2);
      } else {
        Alert.alert('Respuesta incorrecta', 'La respuesta no coincide. Intenta de nuevo.');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPin() {
    if (!newPin.trim() || newPin.length < 4) {
      Alert.alert('PIN requerido', 'El nuevo PIN debe tener al menos 4 dígitos.');
      return;
    }
    if (newPin !== confirmNewPin) {
      Alert.alert('PINs no coinciden', 'Verifica que ambos PINs sean iguales.');
      return;
    }
    setLoading(true);
    try {
      await updatePin(newPin);
      Alert.alert('PIN actualizado', 'Tu PIN ha sido restablecido correctamente.');
      setShowRecovery(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.icon}>🗺️</Text>
            <Text style={[styles.title, { color: colors.text }]}>LearnMap IA</Text>
            {hasRegisteredUser && !showRecovery && (
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Bienvenido de nuevo, {user?.name}
              </Text>
            )}
            {showRecovery && (
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {recoveryStep === 1 ? 'Recupera tu PIN' : 'Establece un nuevo PIN'}
              </Text>
            )}
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface }]}>

            {/* ── REGISTRO ── */}
            {!hasRegisteredUser && (
              <>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Nombre completo"
                  placeholderTextColor={colors.textTertiary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  editable={!loading}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="PIN de acceso (4 digitos)"
                  placeholderTextColor={colors.textTertiary}
                  value={pin}
                  onChangeText={setPin}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  editable={!loading}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Confirmar PIN"
                  placeholderTextColor={colors.textTertiary}
                  value={confirmPin}
                  onChangeText={setConfirmPin}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  editable={!loading}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Pregunta de seguridad (ej: Cual es el nombre de tu primera mascota?)"
                  placeholderTextColor={colors.textTertiary}
                  value={question}
                  onChangeText={setQuestion}
                  autoCapitalize="sentences"
                  editable={!loading}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Respuesta"
                  placeholderTextColor={colors.textTertiary}
                  value={answer}
                  onChangeText={setAnswer}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: colors.primary }]}
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.buttonText}>Crear cuenta</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {/* ── LOGIN ── */}
            {hasRegisteredUser && !showRecovery && (
              <>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="PIN de acceso (4 digitos)"
                  placeholderTextColor={colors.textTertiary}
                  value={pin}
                  onChangeText={setPin}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  editable={!loading}
                />
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: colors.primary }]}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.buttonText}>Ingresar</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleOpenRecovery}
                  activeOpacity={0.7}
                  style={styles.forgotLink}
                >
                  <Text style={[styles.forgotText, { color: colors.primary }]}>
                    Olvidaste tu PIN?
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* ── RECUPERACION: paso 1 ── */}
            {hasRegisteredUser && showRecovery && recoveryStep === 1 && (
              <>
                <View style={[styles.questionBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={[styles.questionLabel, { color: colors.textSecondary }]}>
                    Pregunta de seguridad:
                  </Text>
                  <Text style={[styles.questionText, { color: colors.text }]}>
                    {securityData?.question}
                  </Text>
                </View>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Escribe tu respuesta"
                  placeholderTextColor={colors.textTertiary}
                  value={recoveryAnswer}
                  onChangeText={setRecoveryAnswer}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: colors.primary }]}
                  onPress={handleVerifyAnswer}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.buttonText}>Verificar respuesta</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleBackToLogin}
                  activeOpacity={0.7}
                  style={styles.forgotLink}
                >
                  <Text style={[styles.forgotText, { color: colors.primary }]}>
                    Volver al inicio de sesion
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* ── RECUPERACION: paso 2 ── */}
            {hasRegisteredUser && showRecovery && recoveryStep === 2 && (
              <>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Nuevo PIN (4 digitos)"
                  placeholderTextColor={colors.textTertiary}
                  value={newPin}
                  onChangeText={setNewPin}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  editable={!loading}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  placeholder="Confirmar nuevo PIN"
                  placeholderTextColor={colors.textTertiary}
                  value={confirmNewPin}
                  onChangeText={setConfirmNewPin}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  editable={!loading}
                />
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: colors.primary }]}
                  onPress={handleResetPin}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.buttonText}>Restablecer PIN</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

          </View>

          <Text style={[styles.footer, { color: colors.textTertiary }]}>
            Toda la informacion se almacena de forma local en tu dispositivo.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    borderRadius: 24,
    padding: 24,
    gap: 16,
    elevation: 8,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  input: {
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    borderWidth: 1,
    fontWeight: '500',
  },
  button: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  forgotLink: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  questionBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
  },
  questionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 24,
  },
});
