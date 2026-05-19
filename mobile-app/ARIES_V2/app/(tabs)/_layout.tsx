import { Drawer } from 'expo-router/drawer';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { useRouter, usePathname } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { AuroraColors } from '@/constants/theme';

// ─── Custom drawer content ───────────────────────────────────────
function AuriesDrawer(props: any) {
  const router   = useRouter();
  const pathname = usePathname();

  const items = [
    { label: 'Home',    route: '/(tabs)/',        icon: 'home'    },
    { label: 'Profile', route: '/(tabs)/profile', icon: 'profile' },
    { label: 'History', route: '/(tabs)/history', icon: 'history' },
  ];

  return (
    <View style={drawer.container}>
      <LinearGradient
        colors={['#0f0c1f', '#08070f']}
        style={StyleSheet.absoluteFill}
      />

      {/* Aurora blob */}
      <View style={drawer.blob} />

      {/* Logo */}
      <View style={drawer.logoBlock}>
        <View style={drawer.logoRing}>
          <View style={drawer.logoHex} />
        </View>
        <View>
          <Text style={drawer.logoText}>ARIES</Text>
          <Text style={drawer.logoSub}>Neural AI Assistant</Text>
        </View>
      </View>

      {/* Divider */}
      <View style={drawer.divider} />

      {/* Nav items */}
      <DrawerContentScrollView
        {...props}
        scrollEnabled={false}
        contentContainerStyle={drawer.scrollContent}
      >
        {items.map((item) => {
          const isActive = pathname === item.route ||
            (item.route === '/(tabs)/' && pathname === '/');
          return (
            <TouchableOpacity
              key={item.route}
              style={[drawer.item, isActive && drawer.itemActive]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              {/* Icon placeholder — swap with Ionicons if you prefer */}
              <View style={[drawer.itemIcon, isActive && drawer.itemIconActive]} />
              <Text style={[drawer.itemLabel, isActive && drawer.itemLabelActive]}>
                {item.label}
              </Text>
              {isActive && <View style={drawer.itemDot} />}
            </TouchableOpacity>
          );
        })}
      </DrawerContentScrollView>

      {/* Bottom version tag */}
      <View style={drawer.footer}>
        <View style={drawer.footerDot} />
        <Text style={drawer.footerText}>v2.0 · Neural Link Active</Text>
      </View>
    </View>
  );
}

// ─── Layout ──────────────────────────────────────────────────────
export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => <AuriesDrawer {...props} />}
      screenOptions={{
        headerShown:       false,
        drawerType:        'slide',
        drawerStyle:       { width: 240, backgroundColor: 'transparent' },
        overlayColor:      'rgba(0,0,0,0.6)',
        swipeEdgeWidth:    40,
      }}
    >
      <Drawer.Screen name="index"   options={{ drawerLabel: 'Home'    }} />
      <Drawer.Screen name="profile" options={{ drawerLabel: 'Profile' }} />
      <Drawer.Screen name="history" options={{ drawerLabel: 'History' }} />
    </Drawer>
  );
}

// ─── Drawer styles ────────────────────────────────────────────────
const drawer = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 32,
  },
  blob: {
    position: 'absolute',
    top: -60, left: -60,
    width: 200, height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(109,40,217,0.12)',
  },
  logoBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 22,
    marginBottom: 20,
  },
  logoRing: {
    width: 38, height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,92,246,0.08)',
  },
  logoHex: {
    width: 16, height: 16,
    backgroundColor: 'rgba(139,92,246,0.4)',
    borderRadius: 3,
    transform: [{ rotate: '45deg' }],
  },
  logoText: {
    color: '#ede9fe',
    fontSize: 16,
    letterSpacing: 6,
    fontWeight: '600',
  },
  logoSub: {
    color: 'rgba(139,92,246,0.5)',
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(139,92,246,0.1)',
    marginHorizontal: 22,
    marginBottom: 16,
  },
  scrollContent: { paddingHorizontal: 14 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  itemActive: {
    backgroundColor: 'rgba(139,92,246,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.2)',
  },
  itemIcon: {
    width: 18, height: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  itemIconActive: {
    borderColor: 'rgba(167,139,250,0.55)',
    backgroundColor: 'rgba(139,92,246,0.18)',
  },
  itemLabel: {
    flex: 1,
    color: 'rgba(255,255,255,0.25)',
    fontSize: 13,
    letterSpacing: 1,
    fontWeight: '400',
  },
  itemLabelActive: {
    color: '#c4b5fd',
    fontWeight: '600',
  },
  itemDot: {
    width: 5, height: 5,
    borderRadius: 3,
    backgroundColor: '#a78bfa',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 24,
    marginTop: 'auto',
  },
  footerDot: {
    width: 5, height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(110,231,183,0.5)',
  },
  footerText: {
    color: 'rgba(255,255,255,0.15)',
    fontSize: 8,
    letterSpacing: 1.5,
  },
});