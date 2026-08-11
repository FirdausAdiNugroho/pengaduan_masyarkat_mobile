import api from '@/lib/api'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator, FlatList, RefreshControl,
  StyleSheet, Text, TouchableOpacity, View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending',  color: '#92400E', bg: '#FEF3C7' },
  proses:  { label: 'Diproses', color: '#1E40AF', bg: '#DBEAFE' },
  selesai: { label: 'Selesai',  color: '#065F46', bg: '#D1FAE5' },
  ditolak: { label: 'Ditolak',  color: '#991B1B', bg: '#FEE2E2' },
}

const FILTERS = [
  { val: '', label: 'Semua' },
  { val: 'pending', label: 'Pending' },
  { val: 'proses', label: 'Diproses' },
  { val: 'selesai', label: 'Selesai' },
  { val: 'ditolak', label: 'Ditolak' },
]

const LIMIT = 10

export default function LaporanScreen() {
  const [laporan, setLaporan] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const router = useRouter()

  const load = async (p = 1, s = status, replace = false) => {
    const params = new URLSearchParams({ page: String(p), limit: String(LIMIT) })
    if (s) params.append('status', s)
    const r = await api.get(`/laporan/my?${params}`)
    setLaporan(prev => replace ? r.data.data : [...prev, ...r.data.data])
    setTotal(r.data.total)
  }

  useEffect(() => {
    setLoading(true)
    setPage(1)
    load(1, status, true).finally(() => setLoading(false))
  }, [status])

  const onRefresh = async () => {
    setRefreshing(true)
    setPage(1)
    await load(1, status, true).catch(() => {})
    setRefreshing(false)
  }

  const onLoadMore = async () => {
    if (page >= Math.ceil(total / LIMIT) || loadingMore) return
    setLoadingMore(true)
    const next = page + 1
    setPage(next)
    await load(next, status, false).catch(() => {})
    setLoadingMore(false)
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Filter tabs */}
      <View style={s.filterWrap}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.val}
            style={[s.filterBtn, status === f.val && s.filterActive]}
            onPress={() => setStatus(f.val)}
          >
            <Text style={[s.filterText, status === f.val && s.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={s.center}><ActivityIndicator size="large" color="#2563EB" /></View>
      ) : (
        <FlatList
          data={laporan}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={s.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563EB" />}
          onEndReached={onLoadMore}
          onEndReachedThreshold={0.3}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyEmoji}>📭</Text>
              <Text style={s.emptyText}>Belum ada laporan</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/buat')}>
                <Text style={s.emptyLink}>Buat laporan sekarang →</Text>
              </TouchableOpacity>
            </View>
          }
          ListFooterComponent={loadingMore ? <ActivityIndicator color="#2563EB" style={{ marginVertical: 16 }} /> : null}
          renderItem={({ item: r }) => {
            const st = STATUS[r.status] || { label: r.status, color: '#374151', bg: '#F3F4F6' }
            return (
              <TouchableOpacity style={s.card} onPress={() => router.push(`/laporan/${r.id}` as any)}>                <View style={s.cardLeft}>
                  <View style={s.numBox}><Text style={s.numText}>#{r.id}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.cardTitle} numberOfLines={1}>{r.title}</Text>
                    <Text style={s.cardMeta}>{r.ticket_number} · {r.category}</Text>
                    <Text style={s.cardDate}>
                      {new Date(r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                </View>
                <View style={[s.badge, { backgroundColor: st.bg }]}>
                  <Text style={[s.badgeText, { color: st.color }]}>{st.label}</Text>
                </View>
              </TouchableOpacity>
            )
          }}
        />
      )}
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  filterWrap: {
    flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 6,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F1F5F9' },
  filterActive: { backgroundColor: '#2563EB' },
  filterText: { fontSize: 12, fontWeight: '500', color: '#6B7280' },
  filterTextActive: { color: '#fff', fontWeight: '700' },
  list: { padding: 16, gap: 10 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 44, marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#9CA3AF', marginBottom: 8 },
  emptyLink: { fontSize: 13, color: '#2563EB', fontWeight: '600' },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  numBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  numText: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
  cardTitle: { fontSize: 13, fontWeight: '600', color: '#111827', marginRight: 8 },
  cardMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  cardDate: { fontSize: 10, color: '#D1D5DB', marginTop: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, flexShrink: 0 },
  badgeText: { fontSize: 11, fontWeight: '600' },
})
