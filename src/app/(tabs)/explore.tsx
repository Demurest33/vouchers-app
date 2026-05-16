import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useColorScheme } from 'react-native'
import { Colors, Spacing } from '@/constants/theme'

export default function ActivityScreen() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top + Spacing.three }]}>
      <Text style={[styles.title, { color: theme.text }]}>Actividad</Text>
      <View style={styles.centered}>
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          Aquí aparecerán las notificaciones
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: Spacing.four },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5, marginBottom: Spacing.four },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 16, textAlign: 'center' },
})
