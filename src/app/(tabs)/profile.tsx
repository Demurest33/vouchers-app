import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useColorScheme } from 'react-native'
import { useAuth } from '@/lib/auth'
import { Colors, Spacing } from '@/constants/theme'

export default function ProfileScreen() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const { profile, signOut } = useAuth()

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top + Spacing.three },
      ]}>
      <Text style={[styles.title, { color: theme.text }]}>Perfil</Text>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
          <Text style={[styles.avatarText, { color: theme.primary }]}>
            {profile?.username?.charAt(0).toUpperCase() ?? '?'}
          </Text>
        </View>
        <Text style={[styles.username, { color: theme.text }]}>@{profile?.username}</Text>
        <Text style={[styles.email, { color: theme.textSecondary }]}>{profile?.email}</Text>
      </View>

      <TouchableOpacity
        style={[styles.signOutBtn, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
        onPress={signOut}
        activeOpacity={0.8}>
        <Text style={[styles.signOutText, { color: theme.primary }]}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: Spacing.four },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5, marginBottom: Spacing.four },
  card: {
    borderRadius: 20,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    marginBottom: Spacing.three,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  avatarText: { fontSize: 32, fontWeight: '700' },
  username: { fontSize: 22, fontWeight: '700' },
  email: { fontSize: 15 },
  signOutBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  signOutText: { fontSize: 16, fontWeight: '600' },
})
