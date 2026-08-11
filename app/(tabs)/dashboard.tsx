import api, { UPLOADS_URL } from '@/lib/api'
import { getUser } from '@/lib/auth'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator, Image, RefreshControl,
  ScrollView, StyleSheet, Text, TouchableOpacity, View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending',  color: '#92400E', bg: '#FEF3C7' },
  proses:  { label: 'Diproses', color: '#1E40AF', bg: '#DBEAFE' },
  selesai: { label: 'Selesai',  color: '#065F46', bg: '#D1FAE5' },
  ditolak: { label: 'Ditolak',  color: '#991B1B', bg: '#FEE2E2' },
}

const STATS = [
  { key: 'total',   label: 'Total',    emoji: '📋', color: '#2563EB', bg: '#DBEAFE' },
  { key: 'pending', label: 'Pending',  emoji: '⏳', color: '#D97706', bg: '#FEF3C7' },
  { key: 'proses',  label: 'Diproses', emoji: '🔄', color: '#4F46E5', bg: '#EDE9FE' },
  { key: 'selesai', label: 'Selesai',  emoji: '✅', color: '#059669', bg: '#D1FAE5' },
  { key: 'ditolak', label: 'Ditolak',  emoji: '❌', color: '#DC2626', bg: '#FEE2E2' },
]

export default function DashboardScreen() {
  const [data, setData] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [refreshing, setRefreshing] = useState(false)
  const router = useRouter()

  const load = async () => {
    const [u, r] = await Promise.all([getUser(), api.get('/dashboard/user')])
    setUser(u)
    setData(r.data)
  }

  useEffect(() => { load().catch(() => {}) }, [])

  const onRefresh = async () => {
    setRefreshing(true)
    await load().catch(() => {})
    setRefreshing(false)
  }

  if (!data) return (
    <SafeAreaView style={s.center}>
      <ActivityIndicator size="large" color="#2563EB" />
      <Text style={s.loadingText}>Memuat data...</Text>
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563EB" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greeting}>Selamat datang 👋</Text>
            <Text style={s.userName}>{user?.name}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
            <View style={s.avatarBox}>
              {user?.avatar
                ? <Image source={{ uri: `${UPLOADS_URL}/avatars/${user.avatar}` }} style={s.avatarImg} />
                : <Text style={s.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
              }
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Text style={s.sectionTitle}>Statistik Laporan</Text>
        <View style={s.statsGrid}>
          {STATS.map((c) => {
            return (
              <View key={c.key} style={[s.statCard, { borderLeftColor: c.color }]}>
                <View style={[s.statIconBg, { backgroundColor: c.bg }]}>
                  <Text style={s.statIcon}>{c.emoji}</Text>
                </View>
                <Text style={[s.statNum, { color: c.color }]}>{data.stats?.[c.key] || 0}</Text>
                <Text style={s.statLabel}>{c.label}</Text>
              </View>
            )
          })}
        </View>

        {/* Recent */}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Laporan Terbaru</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/index' as any)}>            <Text style={s.seeAll}>Lihat semua →</Text>
          </TouchableOpacity>
        </View>

        {!data.recent?.length ? (
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>📭</Text>
            <Text style={s.emptyText}>Belum ada laporan</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/buat')}>
              <Text style={s.emptyLink}>Buat laporan pertama →</Text>
            </TouchableOpacity>
          </View>
        ) : data.recent.map((r: any) => {
          const st = STATUS[r.status] || { label: r.status, color: '#374151', bg: '#F3F4F6' }
          return (
            <TouchableOpacity key={r.id} style={s.card} onPress={() => router.push(`/laporan/${r.id}` as any)}>              <View style={s.cardLeft}>
                <View style={s.numBox}><Text style={s.numText}>#{r.id}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle} numberOfLines={1}>{r.title}</Text>
                  <Text style={s.cardMeta}>{r.ticket_number} · {r.category}</Text>
                </View>
              </View>
              <View style={[s.badge, { backgroundColor: st.bg }]}>
                <Text style={[s.badgeText, { color: st.color }]}>{st.label}</Text>
              </View>
            </TouchableOpacity>
          )
        })}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 10, fontSize: 13, color: '#9CA3AF' },
  scroll: { flex: 1, paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, marginBottom: 24 },
  greeting: { fontSize: 13, color: '#6B7280' },
  userName: { fontSize: 20, fontWeight: '800', color: '#111827', marginTop: 2 },
  avatarBox: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: 46, height: 46, borderRadius: 14 },
  avatarText: { fontSize: 19, fontWeight: '800', color: '#2563EB' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 12 },
  seeAll: { fontSize: 13, color: '#2563EB', fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  statCard: {
    flex: 1, minWidth: '28%', backgroundColor: '#fff', borderRadius: 14,
    padding: 14, borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statIcon: { fontSize: 18 },
  statNum: { fontSize: 24, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 11, color: '#6B7280', fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 40, marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#9CA3AF', marginBottom: 8 },
  emptyLink: { fontSize: 13, color: '#2563EB', fontWeight: '600' },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  numBox: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
  cardTitle: { fontSize: 13, fontWeight: '600', color: '#111827', marginRight: 8 },
  cardMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '600' },
})
