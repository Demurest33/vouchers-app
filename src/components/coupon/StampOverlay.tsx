import React, { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import type { CouponStatus } from '@/lib/types'

interface StampOverlayProps {
  status: CouponStatus
  animated?: boolean
}

const STAMP_CONFIG: Record<string, { text: string; sub: string; color: string }> = {
  pending: { text: 'USADO', sub: '¡En camino!', color: '#1B3A2D' },
  fulfilled: { text: 'CUMPLIDO', sub: '✓', color: '#C4622D' },
  expired: { text: 'VENCIDO', sub: '✕', color: '#8A7F7A' },
}

export function StampOverlay({ status, animated = false }: StampOverlayProps) {
  const config = STAMP_CONFIG[status]
  if (!config) return null

  const scale = useSharedValue(animated ? 0 : 1)
  const rotate = useSharedValue(animated ? -40 : -15)
  const opacity = useSharedValue(animated ? 0 : 0.85)

  useEffect(() => {
    if (!animated) return
    opacity.value = withTiming(0.85, { duration: 150 })
    scale.value = withDelay(50, withSpring(1, { damping: 10, stiffness: 200 }))
    rotate.value = withDelay(50, withSpring(-15, { damping: 14, stiffness: 180 }))
  }, [animated])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
    opacity: opacity.value,
  }))

  const isCheck = config.sub === '✓' || config.sub === '✕'

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.container}>
        <Animated.View style={[styles.stamp, { borderColor: config.color }, animatedStyle]}>
          <Text style={[styles.stampText, { color: config.color }]}>{config.text}</Text>
          <Text style={[isCheck ? styles.stampCheck : styles.stampSub, { color: config.color }]}>
            {config.sub}
          </Text>
        </Animated.View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stamp: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    gap: 2,
  },
  stampText: { fontSize: 15, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  stampSub: { fontSize: 10, fontWeight: '600', letterSpacing: 1 },
  stampCheck: { fontSize: 20, fontWeight: '900' },
})
