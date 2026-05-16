import React, { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { Link } from 'expo-router'
import { useColorScheme } from 'react-native'
import { supabase } from '@/lib/supabase'
import { Colors, Spacing } from '@/constants/theme'

export default function RegisterScreen() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleRegister() {
    if (!username.trim()) { setError('Escribe un nombre de usuario'); return }
    if (!email.trim()) { setError('Escribe tu email'); return }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return }

    setLoading(true)
    setError(null)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: username.trim() } },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // Si hay sesión inmediata (email confirmation desactivado), el RouteGuard redirige automáticamente.
    // Si no hay sesión, es porque Supabase mandó un correo de confirmación.
    if (!data.session) {
      setSuccess(true)
    }

    setLoading(false)
  }

  if (success) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.successBox}>
          <Text style={[styles.successTitle, { color: theme.text }]}>Revisa tu correo</Text>
          <Text style={[styles.successSub, { color: theme.textSecondary }]}>
            Te enviamos un enlace de verificación a{'\n'}
            <Text style={{ color: theme.primary, fontWeight: '600' }}>{email}</Text>
          </Text>
          <Text style={[styles.successHint, { color: theme.textSecondary }]}>
            También puedes desactivar la verificación en{'\n'}Supabase → Authentication → Email.
          </Text>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Crear cuenta</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Empieza a regalar cupones
        </Text>
      </View>

      <View style={styles.form}>
        {error && (
          <View style={[styles.errorBox, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.errorText, { color: theme.primary }]}>{error}</Text>
          </View>
        )}

        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
          placeholder="Nombre de usuario"
          placeholderTextColor={theme.textSecondary}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
          placeholder="Email"
          placeholderTextColor={theme.textSecondary}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
          placeholder="Contraseña (mín. 6 caracteres)"
          placeholderTextColor={theme.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
        />

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.85}>
          {loading ? (
            <ActivityIndicator color={Colors.light.background} />
          ) : (
            <Text style={styles.buttonText}>Crear cuenta</Text>
          )}
        </TouchableOpacity>

        <Link href="/(auth)/login" asChild>
          <TouchableOpacity style={styles.linkButton}>
            <Text style={[styles.linkText, { color: theme.textSecondary }]}>
              ¿Ya tienes cuenta?{' '}
              <Text style={{ color: theme.primary, fontWeight: '600' }}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </Link>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.four },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 34, fontWeight: '700', letterSpacing: -0.5, marginBottom: Spacing.one },
  subtitle: { fontSize: 16 },
  form: { gap: 12 },
  errorBox: { padding: 12, borderRadius: 12 },
  errorText: { fontSize: 14, textAlign: 'center' },
  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    borderWidth: 1,
  },
  button: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  buttonText: { color: '#FFF8F0', fontSize: 17, fontWeight: '600' },
  linkButton: { alignItems: 'center', paddingVertical: Spacing.two },
  linkText: { fontSize: 15 },
  successBox: { alignItems: 'center', gap: Spacing.three, paddingHorizontal: Spacing.four },
  successTitle: { fontSize: 28, fontWeight: '700', textAlign: 'center' },
  successSub: { fontSize: 16, textAlign: 'center', lineHeight: 24 },
  successHint: { fontSize: 13, textAlign: 'center', lineHeight: 20, marginTop: Spacing.two },
})
