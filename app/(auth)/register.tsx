import api from '@/lib/api'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import {
    ActivityIndicator, Alert, KeyboardAvoidingView,
    Platform, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View
} from 'react-native'

export default function RegisterScreen() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }))

  const handleRegister = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      Alert.alert('Peringatan', 'Nama, email, dan password wajib diisi')
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/register', { ...form, email: form.email.trim() })
      Alert.alert('Berhasil! 🎉', 'Akun berhasil dibuat. Silakan login.', [
        { text: 'Login Sekarang', onPress: () => router.replace('/(auth)/login') }
      ])
    } catch (err: any) {
      Alert.alert('Gagal', err.response?.data?.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { label: 'Nama Lengkap *', key: 'name', placeholder: 'Nama lengkap Anda' },
    { label: 'Email *', key: 'email', placeholder: 'email@contoh.com', keyboard: 'email-address' as const, caps: 'none' as const },
    { label: 'Password *', key: 'password', placeholder: 'Min. 6 karakter', secure: true },
    { label: 'No. Telepon', key: 'phone', placeholder: '08xxxxxxxxxx', keyboard: 'phone-pad' as const },
    { label: 'Alamat', key: 'address', placeholder: 'Alamat lengkap (opsional)' },
  ]

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.logoWrap}>
          <View style={s.logoBox}>
            <Text style={s.logoEmoji}>📢</Text>
          </View>
          <Text style={s.appName}>Buat Akun Baru</Text>
          <Text style={s.appSub}>Daftar untuk mulai membuat laporan</Text>
        </View>

        <View style={s.card}>
          {fields.map(({ label, key, placeholder, keyboard, caps, secure }) => (
            <View key={key}>
              <Text style={s.label}>{label}</Text>
              <TextInput
                style={s.input} value={(form as any)[key]} onChangeText={set(key)}
                placeholder={placeholder} placeholderTextColor="#9CA3AF"
                keyboardType={keyboard} autoCapitalize={caps || 'sentences'}
                secureTextEntry={secure}
              />
            </View>
          ))}

          <TouchableOpacity style={[s.btn, loading && s.btnOff]} onPress={handleRegister} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnText}>Daftar Sekarang</Text>
            }
          </TouchableOpacity>

          <View style={s.row}>
            <Text style={s.muted}>Sudah punya akun? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={s.link}>Masuk</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', padding: 24 },
  logoWrap: { alignItems: 'center', marginBottom: 28 },
  logoBox: {
    width: 68, height: 68, backgroundColor: '#2563EB', borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  logoEmoji: { fontSize: 30 },
  appName: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 4 },
  appSub: { fontSize: 13, color: '#6B7280' },
  card: {
    width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 2 },
  input: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14,
    color: '#111827', backgroundColor: '#F9FAFB', marginBottom: 12,
  },
  btn: {
    backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', marginTop: 6,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  btnOff: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  muted: { fontSize: 13, color: '#6B7280' },
  link: { fontSize: 13, color: '#2563EB', fontWeight: '700' },
})
