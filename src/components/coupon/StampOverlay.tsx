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
  visible?: boolean
}

const STAMP_CONFIG: Record<string, { text: string; sub: string; color: string; border: string }> = {
  pending: {
    text: 'USADO',
    sub: '¡En camino!',
    color: '#1B3A2D',
    border: '#1B3A2D',
  },
  fulfilled: {
    text: 'CUMPLIDO',
    sub: '✓',
    color: '#C4622D',
    border: '#C4622D',
  },
  expired: {
    text: 'VENCIDO',
    sub: '✕',
    color: '#8A7F7A',
    border: '#8A7F7A',
  },
}

export function StampOverlay({ status, visible = true }: StampOverlayProps) {
  const config = STAMP_CONFIG[status]
  if (!config || !visible) return null

  const scale = useSharedValue(0)
  const rotate = useSharedValue(-40)
  const opacity = useSharedValue(0)

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 150 })
    scale.value = withDelay(50, withSpring(1, { damping: 10, stiffness: 200 }))
    rotate.value = withDelay(50, withSpring(-15, { damping: 14, stiffness: 180 }))
  }, [])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
    opacity: opacity.value,
  }))

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.container}>
        <Animated.View
          style={[styles.stamp, { borderColor: config.color, borderWidth: 4 }, animatedStyle]}>
          <Text style={[styles.stampText, { color: config.color }]}>{config.text}</Text>
          {config.sub !== '✓' && config.sub !== '✕' ? (
            <Text style={[styles.stampSub, { color: config.color }]}>{config.sub}</Text>
          ) : (
            <Text style={[styles.stampCheck, { color: config.color }]}>{config.sub}</Text>
          )}
        </Animated.View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stamp: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    gap: 2,
  },
  stampText: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  stampSub: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  stampCheck: {
    fontSize: 20,
    fontWeight: '900',
  },
})
