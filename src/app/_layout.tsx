import { Stack, useRouter, useSegments } from 'expo-router'
import React, { useEffect } from 'react'

import { AuthProvider, useAuth } from '@/lib/auth'

function RouteGuard() {
  const { session, loading } = useAuth()
  const router = useRouter()
  const segments = useSegments()

  useEffect(() => {
    if (loading) return
    const inAuth = segments[0] === '(auth)'
    const inApp = ['(tabs)', 'create', 'coupon'].includes(segments[0] as string)

    if (!session && !inAuth) {
      router.replace('/(auth)/login')
    } else if (session && inAuth) {
      router.replace('/(tabs)/')
    } else if (session && !inAuth && !inApp) {
      router.replace('/(tabs)/')
    }
  }, [session, loading, segments])

  return null
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RouteGuard />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="index" />
        <Stack.Screen name="explore" />
        <Stack.Screen
          name="coupon/[id]"
          options={{ presentation: 'card', animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="create"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack>
    </AuthProvider>
  )
}
