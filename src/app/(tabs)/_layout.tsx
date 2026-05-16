import React, { useRef } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Slot, usePathname, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useColorScheme } from 'react-native'
import { Gesture, GestureDetector, Directions } from 'react-native-gesture-handler'
import { SymbolView } from 'expo-symbols'

import { AnimatedSplashOverlay } from '@/components/animated-icon'
import { Colors, Spacing } from '@/constants/theme'

const TABS = [
  {
    name: 'index',
    href: '/(tabs)/',
    label: 'Inicio',
    icon: { ios: 'house.fill', android: 'home', web: 'home' } as const,
  },
  {
    name: 'explore',
    href: '/(tabs)/explore',
    label: 'Actividad',
    icon: { ios: 'clock.fill', android: 'schedule', web: 'schedule' } as const,
  },
  {
    name: 'profile',
    href: '/(tabs)/profile',
    label: 'Perfil',
    icon: { ios: 'person.fill', android: 'person', web: 'person' } as const,
  },
]

function getCurrentIndex(pathname: string) {
  if (pathname.includes('explore')) return 1
  if (pathname.includes('profile')) return 2
  return 0
}

export default function TabsLayout() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const pathname = usePathname()

  const currentIndex = getCurrentIndex(pathname)
  const currentIndexRef = useRef(currentIndex)
  currentIndexRef.current = currentIndex

  function navigateTo(index: number) {
    if (index < 0 || index >= TABS.length) return
    router.navigate(TABS[index].href as any)
  }

  const flingLeft = Gesture.Fling()
    .direction(Directions.LEFT)
    .runOnJS(true)
    .onEnd(() => navigateTo(currentIndexRef.current + 1))

  const flingRight = Gesture.Fling()
    .direction(Directions.RIGHT)
    .runOnJS(true)
    .onEnd(() => navigateTo(currentIndexRef.current - 1))

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <AnimatedSplashOverlay />
      <GestureDetector gesture={Gesture.Race(flingLeft, flingRight)}>
        <View style={styles.content}>
          <Slot />
        </View>
      </GestureDetector>

      <View style={[
        styles.tabBar,
        {
          backgroundColor: theme.background,
          borderTopColor: theme.border,
          paddingBottom: insets.bottom || Spacing.three,
        },
      ]}>
        {TABS.map((tab, i) => {
          const active = i === currentIndex
          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tabItem}
              onPress={() => navigateTo(i)}
              activeOpacity={0.7}>
              <SymbolView
                name={tab.icon}
                size={22}
                tintColor={active ? theme.primary : theme.textSecondary}
              />
              <Text style={[
                styles.tabLabel,
                { color: active ? theme.primary : theme.textSecondary },
                active && styles.tabLabelActive,
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: Spacing.two,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: { fontSize: 11, fontWeight: '500' },
  tabLabelActive: { fontWeight: '700' },
})
