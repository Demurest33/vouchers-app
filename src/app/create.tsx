import React, { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useColorScheme } from 'react-native'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Colors, Spacing } from '@/constants/theme'
import type { ColorTheme } from '@/lib/types'

const EXPIRY_OPTIONS = [
  { label: '1 semana', days: 7 },
  { label: '1 mes', days: 30 },
  { label: '3 meses', days: 90 },
  { label: '6 meses', days: 180 },
]

const COLOR_OPTIONS: { key: ColorTheme; label: string; color: string }[] = [
  { key: 'terracotta', label: 'Terracota', color: '#C4622D' },
  { key: 'sage', label: 'Salvia', color: '#8FAF7E' },
  { key: 'rose', label: 'Rosa', color: '#D4849A' },
]

export default function CreateScreen() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { profile } = useAuth()

  const [title, setTitle] = useState('')
  const [recipientUsername, setRecipientUsername] = useState('')
  const [expiryDays, setExpiryDays] = useState(30)
  const [colorTheme, setColorTheme] = useState<ColorTheme>('terracotta')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate() {
    if (!title.trim() || !recipientUsername.trim()) {
      setError('Completa todos los campos')
      return
    }
    setLoading(true)
    setError(null)

    const { data: recipient } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', recipientUsername.trim().replace('@', ''))
      .single()

    if (!recipient) {
      setError('Usuario no encontrado')
      setLoading(false)
      return
    }

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + expiryDays)

    const { error: insertError } = await supabase.from('coupons').insert({
      title: title.trim(),
      sender_id: profile!.id,
      recipient_id: recipient.id,
      expires_at: expiresAt.toISOString(),
      color_theme: colorTheme,
      status: 'active',
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.back()
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.handle, { backgroundColor: theme.border }]} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.four }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <Text style={[styles.screenTitle, { color: theme.text }]}>Nuevo cupón</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.cancel, { color: theme.textSecondary }]}>Cancelar</Text>
          </TouchableOpacity>
        </View>

        {error && (
          <View style={[styles.errorBox, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.errorText, { color: theme.primary }]}>{error}</Text>
          </View>
        )}

        <Text style={[styles.label, { color: theme.textSecondary }]}>¿Qué regalarás?</Text>
        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
          placeholder="Un frappé de oreo, una película juntos..."
          placeholderTextColor={theme.textSecondary}
          value={title}
          onChangeText={setTitle}
          multiline
          numberOfLines={2}
          textAlignVertical="top"
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>¿Para quién?</Text>
        <TextInput
          style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
          placeholder="@usuario"
          placeholderTextColor={theme.textSecondary}
          value={recipientUsername}
          onChangeText={setRecipientUsername}
          autoCapitalize="none"
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Válido por</Text>
        <View style={styles.optionRow}>
          {EXPIRY_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.days}
              style={[
                styles.optionBtn,
                { borderColor: theme.border, backgroundColor: theme.backgroundElement },
                expiryDays === opt.days && { borderColor: theme.primary, backgroundColor: theme.primaryLight },
              ]}
              onPress={() => setExpiryDays(opt.days)}
              activeOpacity={0.8}>
              <Text
                style={[
                  styles.optionText,
                  { color: expiryDays === opt.days ? theme.primary : theme.textSecondary },
                ]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Color del cupón</Text>
        <View style={styles.colorRow}>
          {COLOR_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.colorBtn,
                { backgroundColor: opt.color },
                colorTheme === opt.key && styles.colorBtnSelected,
              ]}
              onPress={() => setColorTheme(opt.key)}
              activeOpacity={0.85}>
              {colorTheme === opt.key && <Text style={styles.colorCheck}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.createBtn, { backgroundColor: theme.primary }]}
          onPress={handleCreate}
          disabled={loading}
          activeOpacity={0.85}>
          {loading ? (
            <ActivityIndicator color={Colors.light.background} />
          ) : (
            <Text style={styles.createBtnText}>Regalar cupón</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  content: { paddingHorizontal: Spacing.four, paddingTop: Spacing.three, gap: Spacing.two },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.two },
  screenTitle: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  cancel: { fontSize: 16 },
  errorBox: { padding: 12, borderRadius: 12 },
  errorText: { fontSize: 14, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: Spacing.two },
  input: {
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    minHeight: 52,
  },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  optionBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5 },
  optionText: { fontSize: 14, fontWeight: '600' },
  colorRow: { flexDirection: 'row', gap: Spacing.three },
  colorBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  colorBtnSelected: { transform: [{ scale: 1.2 }], shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  colorCheck: { color: '#fff', fontSize: 18, fontWeight: '900' },
  createBtn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.three },
  createBtnText: { color: '#FFF8F0', fontSize: 18, fontWeight: '700' },
})
