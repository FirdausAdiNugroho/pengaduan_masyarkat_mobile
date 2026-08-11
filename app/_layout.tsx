import { AuthProvider, useAuth } from '@/lib/AuthContext'
import { router, Stack, useRootNavigationState } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'

function RootGuard() {
  const { user, loading } = useAuth()
  const navState = useRootNavigationState()

  useEffect(() => {
    // Tunggu navigator siap dan auth selesai load
    if (!navState?.key || loading) return

    if (!user) {
      router.replace('/(auth)/login')
    }
  }, [user, loading, navState?.key])
  

  return null
}

function RootLayoutInner() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFC' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    )
  }

  return (
    <>
      <RootGuard />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="laporan" />
      </Stack>
    </>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutInner />
    </AuthProvider>
  )
}
