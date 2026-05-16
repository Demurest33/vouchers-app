import React, { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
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
import type { Coupon } from '@/lib/types'

type Tab = 'received' | 'sent'

export default function ActivityScreen() {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { profile } = useAuth()

  const [activeTab, setActiveTab] = useState<Tab>('received')
  const [received, setReceived] = useState<Coupon[]>([])
  const [sent, setSent] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCoupons = useCallback(async () => {
    if (!profile?.id) return
    setLoading(true)

    const [recRes, sentRes] = await Promise.all([
      supabase
        .from('coupons')
        .select('*, sender:profiles!sender_id(*), recipient:profiles!recipient_id(*)')
        .eq('recipient_id', profile.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('coupons')
        .select('*, sender:profiles!sender_id(*), recipient:profiles!recipient_id(*)')
        .eq('sender_id', profile.id)
        .order('created_at', { ascending: false }),
    ])

    setReceived((recRes.data as Coupon[]) ?? [])
    setSent((sentRes.data as Coupon[]) ?? [])
    setLoading(false)
  }, [profile?.id])

  useEffect(() => {
    fetchCoupons()
  }, [fetchCoupons])

  const coupons = activeTab === 'received' ? received : sent
  const emptyText = activeTab === 'received'
    ? 'Aún no has recibido cupones'
    : 'Aún no has enviado cupones'

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <Text style={[styles.title, { color: theme.text }]}>Actividad</Text>
      </View>

      <View style={[styles.tabRow, { borderBottomColor: theme.border }]}>
        {(['received', 'sent'] as Tab[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.7}>
            <Text style={[
              styles.tabLabel,
              { color: activeTab === tab ? theme.primary : theme.textSecondary },
            ]}>
              {tab === 'received'
                ? `Recibidos${received.length ? ` (${received.length})` : ''}`
                : `Enviados${sent.length ? ` (${sent.length})` : ''}`}
            </Text>
            {activeTab === tab && (
              <View style={[styles.tabIndicator, { backgroundColor: theme.primary }]} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={theme.primary} size="large" />
        </View>
      ) : coupons.length === 0 ? (
        <View style={styles.centered}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>{emptyText}</Text>
        </View>
      ) : (
        <FlatList
          data={coupons}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.three }} />}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchCoupons}
              tintColor={theme.primary}
            />
          }
          renderItem={({ item }) => (
            <CouponTicket
              coupon={item}
              onPress={() => router.push(`/coupon/${item.id}`)}
            />
          )}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.four,
    borderBottomWidth: 1,
    marginBottom: Spacing.three,
  },
  tabBtn: {
    paddingVertical: Spacing.two,
    marginRight: Spacing.four,
    paddingBottom: Spacing.two + 2,
    position: 'relative',
  },
  tabBtnActive: {},
  tabLabel: { fontSize: 15, fontWeight: '600' },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 1,
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16 },
  list: { paddingHorizontal: Spacing.four },
})
