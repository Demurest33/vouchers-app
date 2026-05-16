import React, { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { useColorScheme } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Colors, Spacing } from '@/constants/theme'
import { CustomCalendar } from '@/components/ui/CustomCalendar'
import type { Profile } from '@/lib/types'

const PALETTE = [
  '#C4622D', '#D4849A', '#8FAF7E', '#5B9B8E',
  '#D4A844', '#9B8EC4', '#E07B6A', '#7B8FA1',
  '#8A9B5C', '#9B5C82', '#C4A882', '#6A8EC4',
]

const EXPIRY_PRESETS = [
  { label: '1 sem', days: 7 },
  { label: '1 mes', days: 30 },
  { label: '3 meses', days: 90 },
  { label: '6 meses', days: 180 },
]

function formatDate(d: Date) {
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
}

interface Props {
  visible: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateCouponModal({ visible, onClose, onCreated }: Props) {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const { profile } = useAuth()

  const [title, setTitle] = useState('')
  const [recipientQuery, setRecipientQuery] = useState('')
  const [selectedRecipient, setSelectedRecipient] = useState<Profile | null>(null)
  const [suggestions, setSuggestions] = useState<Profile[]>([])
  const [recentProfiles, setRecentProfiles] = useState<Profile[]>([])
  const [recipientFocused, setRecipientFocused] = useState(false)
  const [expiryDays, setExpiryDays] = useState<number | null>(30)
  const [customDate, setCustomDate] = useState<Date | null>(null)
  const [showCalendar, setShowCalendar] = useState(false)
  const [color, setColor] = useState(PALETTE[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function reset() {
    setTitle('')
    setRecipientQuery('')
    setSelectedRecipient(null)
    setSuggestions([])
    setExpiryDays(30)
    setCustomDate(null)
    setShowCalendar(false)
    setColor(PALETTE[0])
    setError(null)
    setRecipientFocused(false)
  }

  function handleClose() {
    reset()
    onClose()
  }

  useEffect(() => {
    if (visible && profile?.id) fetchRecentProfiles()
  }, [visible, profile?.id])

  async function fetchRecentProfiles() {
    const { data } = await supabase
      .from('coupons')
      .select(`
        sender_id, recipient_id,
        sender:profiles!sender_id(id, username, email, avatar_url, created_at),
        recipient:profiles!recipient_id(id, username, email, avatar_url, created_at)
      `)
      .or(`sender_id.eq.${profile!.id},recipient_id.eq.${profile!.id}`)
      .order('created_at', { ascending: false })
      .limit(20)

    const seen = new Set<string>()
    const list: Profile[] = []
    for (const row of (data ?? []) as any[]) {
      const other = row.sender_id === profile!.id ? row.recipient : row.sender
      if (other && !seen.has(other.id) && other.id !== profile!.id) {
        seen.add(other.id)
        list.push(other)
      }
    }
    setRecentProfiles(list.slice(0, 6))
  }

  useEffect(() => {
    if (selectedRecipient) return
    const q = recipientQuery.trim()
    if (q.length < 1) { setSuggestions([]); return }

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, email, avatar_url, created_at')
        .ilike('username', `${q}%`)
        .neq('id', profile?.id ?? '')
        .limit(5)
      setSuggestions((data as Profile[]) ?? [])
    }, 280)
  }, [recipientQuery, selectedRecipient])

  function selectRecipient(p: Profile) {
    setSelectedRecipient(p)
    setRecipientQuery(p.username)
    setSuggestions([])
    setRecipientFocused(false)
  }

  function clearRecipient() {
    setSelectedRecipient(null)
    setRecipientQuery('')
    setSuggestions([])
  }

  function getExpiryDate(): Date {
    if (customDate) return customDate
    const d = new Date()
    d.setDate(d.getDate() + (expiryDays ?? 30))
    return d
  }

  async function handleCreate() {
    if (!title.trim()) { setError('Escribe qué vas a regalar'); return }
    if (!selectedRecipient) { setError('Selecciona un destinatario'); return }

    setLoading(true)
    setError(null)

    const { error: insertError } = await supabase.from('coupons').insert({
      title: title.trim(),
      sender_id: profile!.id,
      recipient_id: selectedRecipient.id,
      expires_at: getExpiryDate().toISOString(),
      color_theme: color,
      status: 'active',
    })

    setLoading(false)
    if (insertError) { setError(insertError.message); return }
    reset()
    onCreated()
  }

  const showRecentList = recipientFocused && !recipientQuery && recentProfiles.length > 0
  const showSuggestions = suggestions.length > 0 && !selectedRecipient

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'overFullScreen'}
      onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.handle, { backgroundColor: theme.border }]} />

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* header */}
          <View style={styles.titleRow}>
            <Text style={[styles.screenTitle, { color: theme.text }]}>Nuevo cupón</Text>
            <TouchableOpacity onPress={handleClose} activeOpacity={0.7}>
              <Text style={[styles.cancel, { color: theme.textSecondary }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>

          {error && (
            <View style={[styles.errorBox, { backgroundColor: theme.primaryLight }]}>
              <Text style={[styles.errorText, { color: theme.primary }]}>{error}</Text>
            </View>
          )}

          {/* title */}
          <Text style={[styles.label, { color: theme.textSecondary }]}>¿Qué regalarás?</Text>
          <TextInput
            style={[styles.input, styles.inputMulti, { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border }]}
            placeholder="Un frappé, una película juntos..."
            placeholderTextColor={theme.textSecondary}
            value={title}
            onChangeText={setTitle}
            multiline
            textAlignVertical="top"
          />

          {/* recipient */}
          <Text style={[styles.label, { color: theme.textSecondary }]}>¿Para quién?</Text>
          <View style={{ zIndex: 10 }}>
            <View style={[
              styles.recipientRow,
              { backgroundColor: theme.backgroundElement, borderColor: selectedRecipient ? theme.secondary : theme.border },
            ]}>
              <TextInput
                style={[styles.recipientInput, { color: theme.text }]}
                placeholder="@usuario"
                placeholderTextColor={theme.textSecondary}
                value={recipientQuery ? `@${recipientQuery}` : ''}
                onChangeText={t => {
                  setRecipientQuery(t.replace('@', ''))
                  if (selectedRecipient) setSelectedRecipient(null)
                }}
                onFocus={() => setRecipientFocused(true)}
                onBlur={() => setTimeout(() => setRecipientFocused(false), 150)}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!selectedRecipient}
              />
              {selectedRecipient && (
                <TouchableOpacity onPress={clearRecipient} style={styles.clearBtn}>
                  <Text style={[styles.clearText, { color: theme.textSecondary }]}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* autocomplete dropdown */}
            {showSuggestions && (
              <View style={[styles.dropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {suggestions.map((p, i) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.profileRow, i < suggestions.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
                    onPress={() => selectRecipient(p)}
                    activeOpacity={0.7}>
                    <Avatar username={p.username} theme={theme} />
                    <Text style={[styles.profileName, { color: theme.text }]}>@{p.username}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* recent profiles quick access */}
            {showRecentList && (
              <View style={[styles.dropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.recentLabel, { color: theme.textSecondary }]}>Recientes</Text>
                {recentProfiles.map((p, i) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.profileRow, i < recentProfiles.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
                    onPress={() => selectRecipient(p)}
                    activeOpacity={0.7}>
                    <Avatar username={p.username} theme={theme} />
                    <Text style={[styles.profileName, { color: theme.text }]}>@{p.username}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* expiry */}
          <Text style={[styles.label, { color: theme.textSecondary }]}>Fecha de vencimiento</Text>
          <View style={styles.presetRow}>
            {EXPIRY_PRESETS.map(opt => {
              const active = expiryDays === opt.days && !customDate
              return (
                <TouchableOpacity
                  key={opt.days}
                  style={[styles.presetBtn, { borderColor: theme.border, backgroundColor: theme.backgroundElement },
                    active && { borderColor: theme.primary, backgroundColor: theme.primaryLight }]}
                  onPress={() => { setExpiryDays(opt.days); setCustomDate(null); setShowCalendar(false) }}
                  activeOpacity={0.8}>
                  <Text style={[styles.presetText, { color: active ? theme.primary : theme.textSecondary }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
            <TouchableOpacity
              style={[styles.presetBtn, { borderColor: theme.border, backgroundColor: theme.backgroundElement },
                customDate && { borderColor: theme.primary, backgroundColor: theme.primaryLight }]}
              onPress={() => setShowCalendar(v => !v)}
              activeOpacity={0.8}>
              <Text style={[styles.presetText, { color: customDate ? theme.primary : theme.textSecondary }]}>
                {customDate ? formatDate(customDate) : 'Elegir'}
              </Text>
            </TouchableOpacity>
          </View>

          {showCalendar && (
            <View style={styles.calendarWrap}>
              <CustomCalendar
                selected={customDate}
                onSelect={d => { setCustomDate(d); setExpiryDays(null); setShowCalendar(false) }}
                minDate={new Date()}
              />
            </View>
          )}

          {/* color */}
          <Text style={[styles.label, { color: theme.textSecondary }]}>Color</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.colorScroll}>
            {PALETTE.map(c => (
              <View key={c} style={styles.colorDotWrap}>
                <TouchableOpacity
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    color === c && { borderWidth: 3, borderColor: theme.background },
                  ]}
                  onPress={() => setColor(c)}
                  activeOpacity={0.85}>
                  {color === c && <Text style={styles.colorCheck}>✓</Text>}
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          {/* submit */}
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
    </Modal>
  )
}

function Avatar({ username, theme }: { username: string; theme: typeof Colors['light'] }) {
  return (
    <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
      <Text style={[styles.avatarText, { color: theme.primary }]}>
        {username.charAt(0).toUpperCase()}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  content: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two, gap: Spacing.two },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.one },
  screenTitle: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  cancel: { fontSize: 16 },
  errorBox: { padding: 12, borderRadius: 12 },
  errorText: { fontSize: 14, textAlign: 'center' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase', marginTop: Spacing.two },
  input: { borderRadius: 14, paddingHorizontal: Spacing.three, paddingVertical: 14, fontSize: 16, borderWidth: 1, minHeight: 52 },
  inputMulti: { minHeight: 72 },
  recipientRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1.5, paddingHorizontal: Spacing.three, height: 52 },
  recipientInput: { flex: 1, fontSize: 16 },
  clearBtn: { padding: 4 },
  clearText: { fontSize: 16 },
  dropdown: {
    position: 'absolute', top: 56, left: 0, right: 0,
    borderRadius: 14, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 8,
  },
  recentLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', paddingHorizontal: Spacing.three, paddingTop: 10, paddingBottom: 4 },
  profileRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.three, paddingVertical: 11, gap: Spacing.two },
  profileName: { fontSize: 15, fontWeight: '500' },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 14, fontWeight: '700' },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  presetBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5 },
  presetText: { fontSize: 13, fontWeight: '600' },
  calendarWrap: { marginTop: Spacing.two },
  colorScroll: { paddingVertical: Spacing.two, paddingRight: Spacing.two, gap: Spacing.two },
  colorDotWrap: { padding: 3 },
  colorDot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  colorCheck: { color: '#fff', fontSize: 18, fontWeight: '900' },
  createBtn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.three },
  createBtnText: { color: '#FFF8F0', fontSize: 18, fontWeight: '700' },
})
