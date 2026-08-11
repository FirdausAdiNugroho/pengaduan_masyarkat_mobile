import api, { UPLOADS_URL } from '@/lib/api'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import {
    ActivityIndicator, Alert, Image, KeyboardAvoidingView,
    Modal, Platform, ScrollView, StyleSheet,
    Text, TextInput, TouchableOpacity, View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending',  color: '#92400E', bg: '#FEF3C7' },
  proses:  { label: 'Diproses', color: '#1E40AF', bg: '#DBEAFE' },
  selesai: { label: 'Selesai',  color: '#065F46', bg: '#D1FAE5' },
  ditolak: { label: 'Ditolak',  color: '#991B1B', bg: '#FEE2E2' },
}

function AttachmentImage({ filename }: { filename: string }) {
  const [lightbox, setLightbox] = useState(false)
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(filename)
  const url = `${UPLOADS_URL}/laporan/${filename}`

  if (!isImage) return (
    <View style={ad.pdfBox}>
      <Text style={ad.pdfText}>📎 {filename}</Text>
      <Text style={ad.pdfNote}>File PDF tidak bisa ditampilkan di mobile</Text>
    </View>
  )

  return (
    <>
      <TouchableOpacity onPress={() => setLightbox(true)} activeOpacity={0.85}>
        <Image source={{ uri: url }} style={ad.img} resizeMode="cover" />
        <View style={ad.zoomBadge}>
          <Text style={ad.zoomText}>🔍 Tap untuk perbesar</Text>
        </View>
      </TouchableOpacity>

      <Modal visible={lightbox} transparent animationType="fade" onRequestClose={() => setLightbox(false)}>
        <TouchableOpacity style={ad.lbBg} activeOpacity={1} onPress={() => setLightbox(false)}>
          <Image source={{ uri: url }} style={ad.lbImg} resizeMode="contain" />
          <TouchableOpacity style={ad.lbClose} onPress={() => setLightbox(false)}>
            <Text style={ad.lbCloseText}>✕</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  )
}

const ad = StyleSheet.create({
  img: { width: '100%', height: 200, borderRadius: 12 },
  zoomBadge: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)', paddingVertical: 6, borderBottomLeftRadius: 12, borderBottomRightRadius: 12,
    alignItems: 'center',
  },
  zoomText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  pdfBox: { backgroundColor: '#EFF6FF', borderRadius: 10, padding: 12 },
  pdfText: { fontSize: 13, color: '#1E40AF', fontWeight: '500' },
  pdfNote: { fontSize: 11, color: '#6B7280', marginTop: 4 },
  lbBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center' },
  lbImg: { width: '100%', height: '80%' },
  lbClose: {
    position: 'absolute', top: 50, right: 20,
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  lbCloseText: { color: '#fff', fontSize: 18, fontWeight: '700' },
})

export default function DetailLaporanScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const [laporan, setLaporan] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const loadData = async () => {
    const [l, c] = await Promise.all([
      api.get(`/laporan/my/${id}`),
      api.get(`/laporan/${id}/komentar`),
    ])
    setLaporan(l.data)
    setComments(c.data)
  }

  useEffect(() => {
    loadData().catch(() => router.back()).finally(() => setLoading(false))
  }, [id])

  const sendComment = async () => {
    if (!msg.trim()) return
    setSending(true)
    try {
      await api.post(`/laporan/${id}/komentar`, { message: msg.trim() })
      setMsg('')
      const r = await api.get(`/laporan/${id}/komentar`)
      setComments(r.data)
    } catch {
      Alert.alert('Gagal', 'Tidak bisa mengirim komentar')
    } finally {
      setSending(false)
    }
  }

  if (loading) return (
    <SafeAreaView style={s.center}><ActivityIndicator size="large" color="#2563EB" /></SafeAreaView>
  )
  if (!laporan) return null

  const st = STATUS[laporan.status] || { label: laporan.status, color: '#374151', bg: '#F3F4F6' }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Navbar */}
        <View style={s.nav}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <Text style={s.backText}>← Kembali</Text>
          </TouchableOpacity>
          <Text style={s.navTitle}>Detail Laporan</Text>
          <View style={{ width: 80 }} />
        </View>

        <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
          {/* Info */}
          <View style={s.card}>
            <View style={s.cardHead}>
              <View style={{ flex: 1 }}>
                <Text style={s.title}>{laporan.title}</Text>
                <Text style={s.ticket}>{laporan.ticket_number}</Text>
              </View>
              <View style={[s.badge, { backgroundColor: st.bg }]}>
                <Text style={[s.badgeText, { color: st.color }]}>{st.label}</Text>
              </View>
            </View>

            <View style={s.grid}>
              {[
                { label: 'Kategori',  val: laporan.category_name || '-' },
                { label: 'Prioritas', val: (laporan.priority || '-').charAt(0).toUpperCase() + (laporan.priority || '').slice(1) },
                { label: 'Lokasi',    val: laporan.location || '-' },
                { label: 'Ditangani', val: laporan.handler_name || 'Belum ditangani' },
              ].map(({ label, val }) => (
                <View key={label} style={s.gridItem}>
                  <Text style={s.gridLabel}>{label}</Text>
                  <Text style={s.gridVal}>{val}</Text>
                </View>
              ))}
            </View>

            <View style={s.descBox}>
              <Text style={s.descText}>{laporan.description}</Text>
            </View>

            {laporan.admin_note ? (
              <View style={s.noteBox}>
                <Text style={s.noteLabel}>📝 Catatan Admin</Text>
                <Text style={s.noteText}>{laporan.admin_note}</Text>
              </View>
            ) : null}

            {laporan.attachment ? (
              <View style={{ marginTop: 14 }}>
                <Text style={s.attachLabel}>📎 Lampiran</Text>
                <AttachmentImage filename={laporan.attachment} />
              </View>
            ) : null}
          </View>

          {/* Komentar */}
          <View style={s.card}>
            <Text style={s.sectionTitle}>💬 Komentar ({comments.length})</Text>
            {!comments.length && <Text style={s.emptyComment}>Belum ada komentar</Text>}
            {comments.map((c) => (
              <View key={c.id} style={s.commentRow}>
                <View style={s.commentAvatar}>
                  <Text style={s.commentAvatarText}>{c.user_name?.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={s.commentBubble}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <Text style={s.commentName}>{c.user_name}</Text>
                    <View style={s.rolePill}>
                      <Text style={s.roleText}>{c.role}</Text>
                    </View>
                  </View>
                  <Text style={s.commentMsg}>{c.message}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Input komentar */}
        <View style={s.inputBar}>
          <TextInput
            style={s.inputField} value={msg} onChangeText={setMsg}
            placeholder="Tulis komentar..." placeholderTextColor="#9CA3AF" multiline
          />
          <TouchableOpacity style={[s.sendBtn, (!msg.trim() || sending) && s.sendBtnOff]} onPress={sendComment} disabled={!msg.trim() || sending}>
            {sending ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.sendText}>Kirim</Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center' },
  nav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  backBtn: { padding: 4 },
  backText: { fontSize: 14, color: '#2563EB', fontWeight: '600' },
  navTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  scroll: { flex: 1, padding: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 3, flex: 1 },
  ticket: { fontSize: 11, color: '#9CA3AF', fontWeight: '500' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, flexShrink: 0, marginLeft: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  gridItem: { width: '47%' },
  gridLabel: { fontSize: 11, color: '#9CA3AF', marginBottom: 2 },
  gridVal: { fontSize: 13, fontWeight: '600', color: '#111827' },
  descBox: { backgroundColor: '#F8FAFC', borderRadius: 10, padding: 12 },
  descText: { fontSize: 13, color: '#374151', lineHeight: 20 },
  noteBox: {
    marginTop: 12, backgroundColor: '#EFF6FF', borderRadius: 10,
    padding: 12, borderLeftWidth: 3, borderLeftColor: '#2563EB',
  },
  noteLabel: { fontSize: 11, fontWeight: '700', color: '#2563EB', marginBottom: 4 },
  noteText: { fontSize: 13, color: '#1E3A8A', lineHeight: 18 },
  attachLabel: { fontSize: 12, fontWeight: '600', color: '#6B7280', marginBottom: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 14 },
  emptyComment: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', paddingVertical: 16 },
  commentRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  commentAvatar: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: '#DBEAFE',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  commentAvatarText: { fontSize: 14, fontWeight: '700', color: '#2563EB' },
  commentBubble: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 10, padding: 10 },
  commentName: { fontSize: 12, fontWeight: '700', color: '#374151' },
  rolePill: { backgroundColor: '#E5E7EB', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 },
  roleText: { fontSize: 10, color: '#6B7280', textTransform: 'capitalize' },
  commentMsg: { fontSize: 13, color: '#374151', lineHeight: 18 },
  inputBar: {
    flexDirection: 'row', padding: 12, gap: 10, backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#F1F5F9', alignItems: 'flex-end',
  },
  inputField: {
    flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 9, fontSize: 14,
    color: '#111827', backgroundColor: '#F9FAFB', maxHeight: 80,
  },
  sendBtn: {
    backgroundColor: '#2563EB', paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 12, alignItems: 'center', justifyContent: 'center',
  },
  sendBtnOff: { opacity: 0.5 },
  sendText: { color: '#fff', fontSize: 13, fontWeight: '700' },
})
