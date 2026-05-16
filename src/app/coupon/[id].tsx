import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useColorScheme } from 'react-native'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Colors, Spacing } from '@/constants/theme'
import { CouponTicket } from '@/components/coupon/CouponTicket'
import type { Coupon } from '@/lib/types'

export default function CouponDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { profile } = useAuth()

  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [justActed, setJustActed] = useState(false)

  useEffect(() => {
    fetchCoupon()
  }, [id])

  async function fetchCoupon() {
    const { data } = await supabase
      .from('coupons')
      .select('*, sender:profiles!sender_id(*), recipient:profiles!recipient_id(*)')
      .eq('id', id)
      .single()
    setCoupon(data as Coupon)
    setLoading(false)
  }

  async function handleUse() {
    if (!coupon) return
    setActionLoading(true)
    await supabase
      .from('coupons')
      .update({ status: 'pending', used_at: new Date().toISOString() })
      .eq('id', coupon.id)
    await fetchCoupon()
    setJustActed(true)
    setActionLoading(false)
  }

  async function handleFulfill() {
    if (!coupon) return
    setActionLoading(true)
    await supabase
      .from('coupons')
      .update({ status: 'fulfilled', fulfilled_at: new Date().toISOString() })
      .eq('id', coupon.id)
    await fetchCoupon()
    setJustActed(true)
    setActionLoading(false)
  }

  const isRecipient = coupon?.recipient_id === profile?.id
  const isSender = coupon?.sender_id === profile?.id
  const isExpired = coupon ? new Date(coupon.expires_at) < new Date() : false

  const showUseBtn = isRecipient && coupon?.status === 'active' && !isExpired
  const showFulfillBtn = isSender && coupon?.status === 'pending'

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* nav bar */}
      <View style={[styles.nav, { paddingTop: insets.top + Spacing.two }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.primary }]}>← Volver</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={theme.primary} size="large" />
        </View>
      ) : !coupon ? (
        <View style={styles.centered}>
          <Text style={[styles.notFound, { color: theme.textSecondary }]}>Cupón no encontrado</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + Spacing.four },
          ]}
          showsVerticalScrollIndicator={false}>
          <CouponTicket coupon={coupon} animateStamp={justActed} />

          {/* action area */}
          {(showUseBtn || showFulfillBtn || coupon.status === 'fulfilled') && (
            <View style={styles.actionArea}>
              {showUseBtn && (
                <>
                  <Text style={[styles.actionHint, { color: theme.textSecondary }]}>
                    ¿Listo para canjearlo?
                  </Text>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.stamp }]}
                    onPress={handleUse}
                    disabled={actionLoading}
                    activeOpacity={0.85}>
                    {actionLoading ? (
                      <ActivityIndicator color="#FFF8F0" />
                    ) : (
                      <Text style={styles.actionBtnText}>Usar cupón ☕</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}

              {showFulfillBtn && (
                <>
                  <View style={[styles.pendingBanner, { backgroundColor: theme.secondaryLight }]}>
                    <Text style={[styles.pendingText, { color: theme.stamp }]}>
                      ✋ @{coupon.recipient?.username} quiere usar este cupón
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.primary }]}
                    onPress={handleFulfill}
                    disabled={actionLoading}
                    activeOpacity={0.85}>
                    {actionLoading ? (
                      <ActivityIndicator color="#FFF8F0" />
                    ) : (
                      <Text style={styles.actionBtnText}>Marcar como cumplido ✓</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}

              {coupon.status === 'fulfilled' && (
                <View style={[styles.fulfilledBanner, { backgroundColor: theme.primaryLight }]}>
                  <Text style={styles.fulfilledEmoji}>🎉</Text>
                  <Text style={[styles.fulfilledText, { color: theme.primary }]}>
                    ¡Cupón cumplido! Qué bonito momento.
                  </Text>
                </View>
              )}
            </View>
          )}

          {isExpired && coupon.status === 'active' && (
            <View style={[styles.pendingBanner, { backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.pendingText, { color: theme.textSecondary }]}>
                Este cupón venció sin ser canjeado
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  nav: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.two },
  backBtn: { alignSelf: 'flex-start' },
  backText: { fontSize: 16, fontWeight: '600' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16 },
  content: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two, gap: Spacing.three },
  actionArea: { gap: Spacing.two },
  actionHint: { fontSize: 15, textAlign: 'center' },
  actionBtn: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: { color: '#FFF8F0', fontSize: 18, fontWeight: '700' },
  pendingBanner: {
    padding: Spacing.three,
    borderRadius: 14,
    alignItems: 'center',
  },
  pendingText: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
  fulfilledBanner: {
    padding: Spacing.three,
    borderRadius: 14,
    alignItems: 'center',
    gap: Spacing.two,
  },
  fulfilledEmoji: { fontSize: 40 },
  fulfilledText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
})
