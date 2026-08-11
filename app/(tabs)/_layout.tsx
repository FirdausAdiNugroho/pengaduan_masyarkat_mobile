import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

function TabIcon({ emoji, label, focused }: { emoji: string; label: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 6 }}>
      <Text style={{ fontSize: 20 }}>{emoji}</Text>
      <Text style={{
        fontSize: 10, marginTop: 2,
        color: focused ? '#2563EB' : '#9CA3AF',
        fontWeight: focused ? '700' : '400',
      }}>
        {label}
      </Text>
    </View>
  )
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#fff', elevation: 0, shadowOpacity: 0 },
        headerTitleStyle: { fontSize: 16, fontWeight: '700', color: '#111827' },
        tabBarStyle: {
          backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F1F5F9',
          height: 68, paddingBottom: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Beranda" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Laporan Saya',
          tabBarIcon: ({ focused }) => <TabIcon emoji="📋" label="Laporan" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="buat"
        options={{
          title: 'Buat Laporan',
          tabBarIcon: ({ focused }) => (
            <View style={{
              width: 54, height: 54, borderRadius: 16, backgroundColor: '#2563EB',
              alignItems: 'center', justifyContent: 'center', marginBottom: 20,
              shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4, shadowRadius: 8, elevation: 7,
            }}>
              <Text style={{ fontSize: 26, color: '#fff', lineHeight: 30 }}>+</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profil" focused={focused} />,
        }}
      />
    </Tabs>
  )
}
