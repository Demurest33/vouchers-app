import React, { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useColorScheme } from 'react-native'
import { Colors, Spacing } from '@/constants/theme'

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do']
const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

interface CustomCalendarProps {
  selected: Date | null
  onSelect: (date: Date) => void
  minDate?: Date
}

export function CustomCalendar({ selected, onSelect, minDate }: CustomCalendarProps) {
  const scheme = useColorScheme() ?? 'light'
  const theme = Colors[scheme]
  const today = new Date()

  const [year, setYear] = useState(selected?.getFullYear() ?? today.getFullYear())
  const [month, setMonth] = useState(selected?.getMonth() ?? today.getMonth())

  const min = minDate ?? today

  function daysInMonth(y: number, m: number) {
    return new Date(y, m + 1, 0).getDate()
  }

  function firstWeekday(y: number, m: number) {
    const d = new Date(y, m, 1).getDay()
    return d === 0 ? 6 : d - 1
  }

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }

  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }

  const total = daysInMonth(year, month)
  const pad = firstWeekday(year, month)
  const cells = [...Array(pad).fill(0), ...Array.from({ length: total }, (_, i) => i + 1)]

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn} activeOpacity={0.6}>
          <Text style={[styles.arrow, { color: theme.primary }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, { color: theme.text }]}>
          {MONTHS[month]} {year}
        </Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn} activeOpacity={0.6}>
          <Text style={[styles.arrow, { color: theme.primary }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map(d => (
          <Text key={d} style={[styles.weekDay, { color: theme.textSecondary }]}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`e${i}`} style={styles.cell} />

          const date = new Date(year, month, day)
          const minNorm = new Date(min)
          minNorm.setHours(0, 0, 0, 0)
          const disabled = date < minNorm

          const isSel = selected
            ? selected.getDate() === day && selected.getMonth() === month && selected.getFullYear() === year
            : false

          const isTod = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year

          return (
            <TouchableOpacity
              key={day}
              style={[
                styles.cell,
                isSel && { backgroundColor: theme.primary, borderRadius: 22 },
                isTod && !isSel && { borderRadius: 22, borderWidth: 1.5, borderColor: theme.primary },
              ]}
              onPress={() => !disabled && onSelect(new Date(year, month, day))}
              disabled={disabled}
              activeOpacity={0.7}>
              <Text style={[
                styles.dayText,
                { color: theme.text },
                disabled && { color: theme.textSecondary, opacity: 0.3 },
                isSel && { color: '#FFF8F0', fontWeight: '700' },
                isTod && !isSel && { color: theme.primary, fontWeight: '600' },
              ]}>
                {day}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const CELL_SIZE = 40

const styles = StyleSheet.create({
  container: { borderRadius: 16, padding: Spacing.three, overflow: 'hidden' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  navBtn: { padding: Spacing.two },
  arrow: { fontSize: 28, fontWeight: '300', lineHeight: 30 },
  monthTitle: { fontSize: 16, fontWeight: '600' },
  weekRow: { flexDirection: 'row', marginBottom: Spacing.one },
  weekDay: {
    width: CELL_SIZE,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { fontSize: 14 },
})
