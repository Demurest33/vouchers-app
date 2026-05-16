import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useColorScheme } from 'react-native'
import { Colors, Spacing } from '@/constants/theme'
import { StampOverlay } from './StampOverlay'
import type { Coupon, ColorTheme } from '@/lib/types'

const THEME_COLORS: Record<ColorTheme, { bg: string; light: string; text: string }> = {
  terracotta: { bg: '#C4622D', light: '#F5D5BE', text: '#FFF8F0' },
  sage: { bg: '#8FAF7E', light: '#D4E4CC', text: '#1B3A2D' },
  rose: { bg: '#D4849A', light: '#F5D5DC', text: '#FFF8F0' },
}

function PerforatedLine({ bgColor }: { bgColor: string }) {
  return (
    <View style={styles.perfRow}>
      <View style={[styles.notch, { backgroundColor: bgColor, left: -13 }]} />
      <View style={styles.dashLine}>
        {Array.from({ length: 22 }).map((_, i) => (
          <View key={i} style={styles.dash} />
        ))}
      </View>
      <View style={[styles.notch, { backgroundColor: bgColor, right: -13 }]} />
    </View>
  )
}

function formatExpiry(iso: string) {
  const date = new Date(iso)
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
}

function isExpired(iso: string) {
  return new Date(iso) < new Date()
}

interface CouponTicketProps {
  coupon: Coupon
  onPress?: () => void
  compact?: boolean
}

export function CouponTicket({ coupon, onPress, compact = false }: CouponTicketProps) {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]

  const tc = THEME_COLORS[coupon.color_theme]
  const expired = isExpired(coupon.expires_at)
  const showStamp = coupon.status === 'pending' || coupon.status === 'fulfilled' || expired

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.88 : 1}
      disabled={!onPress}
      style={[styles.shadow]}>
      <View style={[styles.ticket, { backgroundColor: theme.card }]}>
        {/* top colored section */}
        <View style={[styles.topSection, { backgroundColor: expired ? '#9A9090' : tc.bg }]}>
          <View style={styles.topHeader}>
            <Text style={[styles.couponLabel, { color: tc.text, opacity: 0.7 }]}>CUPÓN</Text>
            {coupon.sender?.username && (
              <Text style={[styles.fromLabel, { color: tc.text, opacity: 0.7 }]}>
                de @{coupon.sender.username}
              </Text>
            )}
          </View>
          <Text style={[styles.title, { color: tc.text }]} numberOfLines={compact ? 2 : 3}>
            {coupon.title}
          </Text>
          {coupon.recipient?.username && (
            <Text style={[styles.toLabel, { color: tc.text, opacity: 0.8 }]}>
              para @{coupon.recipient.username}
            </Text>
          )}
        </View>

        {/* perforated separator */}
        <PerforatedLine bgColor={theme.background} />

        {/* bottom section */}
        <View style={styles.bottomSection}>
          <View style={styles.expiryRow}>
            <Text style={[styles.expiryLabel, { color: theme.textSecondary }]}>
              Válido hasta
            </Text>
            <Text
              style={[styles.expiryDate, { color: expired ? theme.textSecondary : theme.primary }]}>
              {formatExpiry(coupon.expires_at)}
            </Text>
          </View>

          <StatusChip status={expired ? 'expired' : coupon.status} theme={theme} />
        </View>

        {/* stamp */}
        {showStamp && (
          <StampOverlay status={expired && coupon.status === 'active' ? 'expired' : coupon.status} />
        )}
      </View>
    </TouchableOpacity>
  )
}

function StatusChip({
  status,
  theme,
}: {
  status: string
  theme: (typeof Colors)['light']
}) {
  const config: Record<string, { label: string; bg: string; text: string }> = {
    active: { label: 'Activo', bg: theme.secondaryLight, text: theme.stamp },
    pending: { label: 'En uso', bg: theme.primaryLight, text: theme.primary },
    fulfilled: { label: 'Cumplido ✓', bg: theme.primaryLight, text: theme.primary },
    expired: { label: 'Vencido', bg: theme.backgroundSelected, text: theme.textSecondary },
  }
  const c = config[status] ?? config.active

  return (
    <View style={[styles.chip, { backgroundColor: c.bg }]}>
      <Text style={[styles.chipText, { color: c.text }]}>{c.label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#2C1810',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    borderRadius: 20,
  },
  ticket: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  topSection: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
    gap: Spacing.one,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  couponLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  fromLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  toLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: Spacing.one,
  },
  perfRow: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  notch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    position: 'absolute',
    zIndex: 1,
  },
  dashLine: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  dash: {
    width: 5,
    height: 1.5,
    backgroundColor: '#C0B0A8',
    borderRadius: 1,
  },
  bottomSection: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  expiryRow: {
    flex: 1,
    gap: 2,
  },
  expiryLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  expiryDate: {
    fontSize: 14,
    fontWeight: '600',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
})
