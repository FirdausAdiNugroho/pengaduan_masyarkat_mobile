import api, { UPLOADS_URL } from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import * as ImagePicker from 'expo-image-picker'
import { useEffect, useState } from 'react'
import {
    ActivityIndicator, Alert, Image, KeyboardAvoidingView,
    Platform, ScrollView, StyleSheet, Text,
    TextInput, TouchableOpacity, View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function ProfilScreen() {
  const [profile, setProfile] = useState<any>(null)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [passForm, setPassForm] = useState({ old_password: '', new_password: '' })
  const [avatar, setAvatar] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [passLoading, setPassLoading] = useState(false)
  const { signOut } = useAuth()

  const loadProfile = async () => {
    const r = await api.get('/users/profile')
    setProfile(r.data)
    setForm({ name: r.data.name || '', phone: r.data.phone || '', address: r.data.address || '' })
  }

  useEffect(() => { loadProfile().catch(() => {}) }, [])

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 })
    if (!result.canceled) setAvatar(result.assets[0])
  }

  const saveProfile = async () => {
    if (!form.name.trim()) { Alert.alert('Peringatan', 'Nama wajib diisi'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name.trim())
      fd.append('phone', form.phone)
      fd.append('address', form.address)
      if (avatar) {
        const ext = avatar.uri.split('.').pop() || 'jpg'
        fd.append('avatar', { uri: avatar.uri, type: `image/${ext}`, name: `avatar.${ext}` } as any)
      }
      await api.put('/users/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      Alert.alert('Berhasil', 'Profil berhasil diperbarui')
      setAvatar(null)
      await loadProfile()
    } catch (err: any) {
      Alert.alert('Gagal', err.response?.data?.message || 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  const changePassword = async () => {
    if (!passForm.old_password || !passForm.new_password) {
      Alert.alert('Peringatan', 'Password lama dan baru wajib diisi')
      return
    }
    if (passForm.new_password.length < 6) {
      Alert.alert('Peringatan', 'Password baru minimal 6 karakter')
      return
    }
    setPassLoading(true)
    try {
      await api.put('/users/profile/password', passForm)
      Alert.alert('Berhasil', 'Password berhasil diubah')
      setPassForm({ old_password: '', new_password: '' })
    } catch (err: any) {
      Alert.alert('Gagal', err.response?.data?.message || 'Password lama salah')
    } finally {
      setPassLoading(false)
    }
  }

  const logout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar', style: 'destructive', onPress: async () => {
          await signOut()
          router.replace('/(auth)/login')
        }
      }
    ])
  }

  if (!profile) return (
    <SafeAreaView style={s.center}><ActivityIndicator size="large" color="#2563EB" /></SafeAreaView>
  )

  const avatarUrl = avatar?.uri || (profile.avatar ? `${UPLOADS_URL}/avatars/${profile.avatar}` : null)

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Avatar & Info */}
          <View style={s.profileHead}>
            <TouchableOpacity onPress={pickAvatar}>
              <View style={s.avatarWrap}>
                {avatarUrl
                  ? <Image source={{ uri: avatarUrl }} style={s.avatarImg} />
                  : <Text style={s.avatarInitial}>{profile.name?.charAt(0).toUpperCase()}</Text>
                }
                <View style={s.editBadge}><Text style={{ fontSize: 12 }}>✏️</Text></View>
              </View>
            </TouchableOpacity>
            <Text style={s.profileName}>{profile.name}</Text>
            <Text style={s.profileEmail}>{profile.email}</Text>
            <View style={s.rolePill}><Text style={s.roleText}>{profile.role}</Text></View>
          </View>

          {/* Edit Profil */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Edit Profil</Text>
            {[
              { label: 'Nama Lengkap', key: 'name', placeholder: 'Nama lengkap' },
              { label: 'No. Telepon', key: 'phone', placeholder: '08xxxxxxxxxx', keyboard: 'phone-pad' as const },
              { label: 'Alamat', key: 'address', placeholder: 'Alamat lengkap', multi: true },
            ].map(({ label, key, placeholder, keyboard, multi }) => (
              <View key={key}>
                <Text style={s.label}>{label}</Text>
                <TextInput
                  style={[s.input, multi && s.textarea]}
                  value={(form as any)[key]}
                  onChangeText={(v) => setForm(f => ({ ...f, [key]: v }))}
                  placeholder={placeholder} placeholderTextColor="#9CA3AF"
                  keyboardType={keyboard} multiline={multi} numberOfLines={multi ? 3 : 1}
                  textAlignVertical={multi ? 'top' : 'center'}
                />
              </View>
            ))}
            <TouchableOpacity style={[s.btn, loading && s.btnOff]} onPress={saveProfile} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Simpan Profil</Text>}
            </TouchableOpacity>
          </View>

          {/* Ganti Password */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Ubah Password</Text>
            <Text style={s.label}>Password Lama</Text>
            <TextInput
              style={s.input} value={passForm.old_password}
              onChangeText={(v) => setPassForm(f => ({ ...f, old_password: v }))}
              placeholder="••••••••" placeholderTextColor="#9CA3AF" secureTextEntry
            />
            <Text style={s.label}>Password Baru</Text>
            <TextInput
              style={s.input} value={passForm.new_password}
              onChangeText={(v) => setPassForm(f => ({ ...f, new_password: v }))}
              placeholder="Min. 6 karakter" placeholderTextColor="#9CA3AF" secureTextEntry
            />
            <TouchableOpacity style={[s.btnGray, passLoading && s.btnOff]} onPress={changePassword} disabled={passLoading}>
              {passLoading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Ubah Password</Text>}
            </TouchableOpacity>
          </View>

          {/* Logout */}
          <TouchableOpacity style={s.logoutBtn} onPress={logout}>
            <Text style={s.logoutText}>🚪  Keluar dari Akun</Text>
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 16 },
  profileHead: { alignItems: 'center', paddingVertical: 24 },
  avatarWrap: {
    width: 90, height: 90, borderRadius: 26, backgroundColor: '#DBEAFE',
    alignItems: 'center', justifyContent: 'center', overflow: 'visible', marginBottom: 12,
  },
  avatarImg: { width: 90, height: 90, borderRadius: 26 },
  avatarInitial: { fontSize: 38, fontWeight: '800', color: '#2563EB' },
  editBadge: {
    position: 'absolute', bottom: -4, right: -4,
    width: 30, height: 30, borderRadius: 9, backgroundColor: '#2563EB',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, elevation: 3,
  },
  profileName: { fontSize: 18, fontWeight: '800', color: '#111827', marginBottom: 2 },
  profileEmail: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  rolePill: { backgroundColor: '#DBEAFE', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  roleText: { fontSize: 12, color: '#1E40AF', fontWeight: '700', textTransform: 'capitalize' },
  section: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 11, fontSize: 14,
    color: '#111827', backgroundColor: '#F9FAFB', marginBottom: 12,
  },
  textarea: { minHeight: 80, paddingTop: 10 },
  btn: {
    backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 4,
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3,
  },
  btnGray: { backgroundColor: '#374151', borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  btnOff: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  logoutBtn: {
    backgroundColor: '#fff', borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#FEE2E2',
  },
  logoutText: { fontSize: 14, color: '#DC2626', fontWeight: '700' },
})
