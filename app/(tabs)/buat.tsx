import api from '@/lib/api'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView,
  Platform, ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const PRIORITIES = [
  { val: 'rendah', label: 'Rendah', emoji: '🟢' },
  { val: 'sedang', label: 'Sedang', emoji: '🟡' },
  { val: 'tinggi', label: 'Tinggi', emoji: '🔴' },
]

export default function BuatLaporanScreen() {
  const [form, setForm] = useState({ title: '', description: '', category_id: '', priority: 'sedang', location: '' })
  const [categories, setCategories] = useState<any[]>([])
  const [file, setFile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }))

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data)).catch(() => {})
  }, [])

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) { Alert.alert('Izin diperlukan', 'Izinkan akses galeri.'); return }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 })
    if (!result.canceled) setFile(result.assets[0])
  }

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync()
    if (!perm.granted) { Alert.alert('Izin diperlukan', 'Izinkan akses kamera.'); return }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 })
    if (!result.canceled) setFile(result.assets[0])
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.description.trim() || !form.category_id) {
      Alert.alert('Peringatan', 'Judul, deskripsi, dan kategori wajib diisi')
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title.trim())
      fd.append('description', form.description.trim())
      fd.append('category_id', form.category_id)
      fd.append('priority', form.priority)
      if (form.location.trim()) fd.append('location', form.location.trim())
      if (file) {
        const ext = file.uri.split('.').pop() || 'jpg'
        fd.append('attachment', { uri: file.uri, type: `image/${ext}`, name: `foto.${ext}` } as any)
      }
      const { data } = await api.post('/laporan', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      Alert.alert('Laporan Terkirim! ✅', `No. Tiket: ${data.ticketNumber}\n\nLaporan kamu sudah diterima dan akan segera diproses.`, [
        { text: 'Lihat Laporan', onPress: () => router.replace('/(tabs)') }
      ])
    } catch (err: any) {
      Alert.alert('Gagal', err.response?.data?.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Judul */}
          <View style={s.section}>
            <Text style={s.sLabel}>Judul Laporan <Text style={s.req}>*</Text></Text>
            <TextInput
              style={s.input} value={form.title} onChangeText={set('title')}
              placeholder="Deskripsikan masalah secara singkat..." placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Kategori */}
          <View style={s.section}>
            <Text style={s.sLabel}>Kategori <Text style={s.req}>*</Text></Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {categories.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[s.chip, form.category_id === String(c.id) && s.chipActive]}
                    onPress={() => set('category_id')(String(c.id))}
                  >
                    <Text style={[s.chipText, form.category_id === String(c.id) && s.chipTextActive]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Prioritas */}
          <View style={s.section}>
            <Text style={s.sLabel}>Prioritas</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p.val}
                  style={[s.chip, form.priority === p.val && s.chipActive, { flex: 1, justifyContent: 'center' }]}
                  onPress={() => set('priority')(p.val)}
                >
                  <Text style={[s.chipText, form.priority === p.val && s.chipTextActive]}>{p.emoji} {p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Lokasi */}
          <View style={s.section}>
            <Text style={s.sLabel}>Lokasi Kejadian</Text>
            <TextInput
              style={s.input} value={form.location} onChangeText={set('location')}
              placeholder="Contoh: Jl. Merdeka No. 10 (opsional)" placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Deskripsi */}
          <View style={s.section}>
            <Text style={s.sLabel}>Deskripsi Lengkap <Text style={s.req}>*</Text></Text>
            <TextInput
              style={[s.input, s.textarea]} value={form.description} onChangeText={set('description')}
              placeholder="Jelaskan secara detail kejadian dan dampaknya..."
              placeholderTextColor="#9CA3AF" multiline numberOfLines={6} textAlignVertical="top"
            />
          </View>

          {/* Lampiran */}
          <View style={s.section}>
            <Text style={s.sLabel}>Lampiran Foto</Text>
            {file ? (
              <View>
                <Image source={{ uri: file.uri }} style={s.preview} resizeMode="cover" />
                <TouchableOpacity style={s.removeBtn} onPress={() => setFile(null)}>
                  <Text style={s.removeBtnText}>✕ Hapus foto</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity style={s.attachBtn} onPress={pickImage}>
                  <Text style={s.attachIcon}>🖼️</Text>
                  <Text style={s.attachText}>Galeri</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.attachBtn} onPress={takePhoto}>
                  <Text style={s.attachIcon}>📷</Text>
                  <Text style={s.attachText}>Kamera</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Submit */}
          <TouchableOpacity style={[s.submitBtn, loading && s.btnOff]} onPress={handleSubmit} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.submitText}>📤  Kirim Laporan</Text>
            }
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 16 },
  section: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  sLabel: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 10 },
  req: { color: '#EF4444' },
  input: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 11, fontSize: 14,
    color: '#111827', backgroundColor: '#F9FAFB',
  },
  textarea: { minHeight: 130, paddingTop: 10 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#F1F5F9', borderWidth: 1.5, borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  chipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  chipTextActive: { color: '#fff' },
  preview: { width: '100%', height: 180, borderRadius: 10, marginBottom: 8 },
  removeBtn: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#FEE2E2', borderRadius: 8 },
  removeBtnText: { fontSize: 12, color: '#DC2626', fontWeight: '600' },
  attachBtn: {
    flex: 1, paddingVertical: 16, borderRadius: 12, backgroundColor: '#F1F5F9',
    alignItems: 'center', borderWidth: 1.5, borderColor: '#E5E7EB', borderStyle: 'dashed',
  },
  attachIcon: { fontSize: 24, marginBottom: 4 },
  attachText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  submitBtn: {
    backgroundColor: '#2563EB', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  btnOff: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '700' },
})
