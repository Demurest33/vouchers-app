import React, { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useColorScheme } from 'react-native'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Colors, Spacing } from '@/constants/theme'
import { CouponTicket } from '@/components/coupon/CouponTicket'
import { CreateCouponModal } from '@/components/modals/CreateCouponModal'
import type { Coupon } from '@/lib/types'

export default function HomeScreen() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { profile } = useAuth()

  const [toFulfill, setToFulfill] = useState<Coupon[]>([])
  const [available, setAvailable] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  const fetchCoupons = useCallback(async () => {
    if (!profile?.id) return
    setLoading(true)

    const now = new Date().toISOString()

    const [fulfillRes, availRes] = await Promise.all([
      // Cupones que envié, el receptor usó, tengo que cumplir
      supabase
        .from('coupons')
        .select('*, sender:profiles!sender_id(*), recipient:profiles!recipient_id(*)')
        .eq('sender_id', profile.id)
        .eq('status', 'pending')
        .order('used_at', { ascending: true }),

      // Cupones que recibí, activos, no vencidos
      supabase
        .from('coupons')
        .select('*, sender:profiles!sender_id(*), recipient:profiles!recipient_id(*)')
        .eq('recipient_id', profile.id)
        .eq('status', 'active')
        .gt('expires_at', now)
        .order('expires_at', { ascending: true }),
    ])

    setToFulfill((fulfillRes.data as Coupon[]) ?? [])
    setAvailable((availRes.data as Coupon[]) ?? [])
    setLoading(false)
  }, [profile?.id])

  useEffect(() => {
    fetchCoupons()
  }, [fetchCoupons])

  const isEmpty = toFulfill.length === 0 && available.length === 0

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>
            Hola, @{profile?.username ?? '…'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.newBtn, { backgroundColor: theme.primary }]}
          onPress={() => setShowCreate(true)}
          activeOpacity={0.85}>
          <Text style={styles.newBtnText}>+ Nuevo</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={theme.primary} size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchCoupons}
              tintColor={theme.primary}
            />
          }>

          {isEmpty && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Todo al día</Text>
              <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                No tienes cupones pendientes ni disponibles.{'\n'}
                Regala uno para empezar.
              </Text>
            </View>
          )}

          {toFulfill.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Por cumplir</Text>
                <View style={[styles.badge, { backgroundColor: theme.primary }]}>
                  <Text style={styles.badgeText}>{toFulfill.length}</Text>
                </View>
              </View>
              <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
                {toFulfill.length === 1
                  ? 'Alguien está esperando que cumplas este cupón'
                  : 'Alguien está esperando que cumplas estos cupones'}
              </Text>
              <View style={styles.cardList}>
                {toFulfill.map(coupon => (
                  <CouponTicket
                    key={coupon.id}
                    coupon={coupon}
                    onPress={() => router.push(`/coupon/${coupon.id}`)}
                  />
                ))}
              </View>
            </View>
          )}

          {available.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Disponibles</Text>
                <View style={[styles.badge, { backgroundColor: theme.secondaryLight }]}>
                  <Text style={[styles.badgeText, { color: theme.stamp }]}>{available.length}</Text>
                </View>
              </View>
              <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
                Cupones que puedes usar cuando quieras
              </Text>
              <View style={styles.cardList}>
                {available.map(coupon => (
                  <CouponTicket
                    key={coupon.id}
                    coupon={coupon}
                    onPress={() => router.push(`/coupon/${coupon.id}`)}
                  />
                ))}
              </View>
            </View>
          )}

        </ScrollView>
      )}

      <CreateCouponModal
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => { setShowCreate(false); fetchCoupons() }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  newBtn: { paddingHorizontal: Spacing.three, paddingVertical: 10, borderRadius: 20 },
  newBtnText: { color: '#FFF8F0', fontSize: 15, fontWeight: '600' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two, gap: Spacing.five },
  emptyState: { paddingTop: 60, alignItems: 'center', gap: Spacing.two },
  emptyTitle: { fontSize: 20, fontWeight: '600' },
  emptySubtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  section: { gap: Spacing.two },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#FFF8F0' },
  sectionSub: { fontSize: 13, lineHeight: 18, marginTop: -4 },
  cardList: { gap: Spacing.three },
})
