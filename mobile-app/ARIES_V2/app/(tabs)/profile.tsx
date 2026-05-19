import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDrawer } from '@/hooks/useDrawer';
import { AuroraColors, Gradients } from '@/constants/theme';
import { useAriesStore } from '@/hooks/useAriesStore';

export default function ProfileScreen() {

const { open: openDrawer } = useDrawer();

  const stats = [
    { label: 'Sessions',  value: '142' },
    { label: 'Accuracy',  value: '98%' },
    { label: 'Memories',  value: '24'  },
    { label: 'Uptime',    value: '4h'  },
  ];

  const systemRows = [
    { key: 'Neural Link',    value: 'Stable',   accent: AuroraColors.state.listening.text },
    { key: 'Backend Ping',   value: '12 ms',    accent: AuroraColors.text.primary },
    { key: 'Memory Load',    value: '67%',      accent: AuroraColors.state.idle.text },
    { key: 'Model',          value: 'ARIES v2', accent: AuroraColors.text.primary },
  ];

  const user = useAriesStore((s) => s.user);

  return (
    <View style={s.container}>
      <LinearGradient colors={Gradients.background} style={StyleSheet.absoluteFill} />

      {/* Aurora blobs */}
      <View style={[s.blob, { top: -60, left: -60, backgroundColor: 'rgba(109,40,217,0.12)' }]} />
      <View style={[s.blob, { bottom: 40, right: -40, width: 180, height: 180, backgroundColor: 'rgba(13,148,136,0.07)' }]} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={openDrawer}
          style={s.hamburger}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <View style={s.hamLine} />
          <View style={[s.hamLine, { width: 14 }]} />
          <View style={s.hamLine} />
        </TouchableOpacity>
        <View style={s.headerDot} />
        <Text style={s.headerText}>User Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar card */}
        <View style={s.avatarCard}>
          <LinearGradient
            colors={['rgba(139,92,246,0.15)', 'rgba(139,92,246,0.03)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.avatarRing}>
            <Text style={s.avatarInitials}>AR</Text>
          </View>
          <View style={s.avatarInfo}>
            <Text style={s.avatarName}>Arjun</Text>
            <Text style={s.avatarRole}>Primary User · Linked</Text>
          </View>
          <View style={s.activeBadge}>
            <View style={s.activeDot} />
            <Text style={s.activeBadgeText}>Active</Text>
          </View>
        </View>

        {/* Stats grid */}
        <View style={s.statsGrid}>
          {stats.map((st) => (
            <View key={st.label} style={s.statCell}>
              <Text style={s.statVal}>{st.value}</Text>
              <Text style={s.statKey}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* System status */}
        <View style={s.panel}>
          <LinearGradient
            colors={['rgba(139,92,246,0.06)', 'transparent']}
            style={StyleSheet.absoluteFill}
          />
          <View style={s.panelHeader}>
            <View style={[s.panelDot, { backgroundColor: AuroraColors.state.listening.primary }]} />
            <Text style={s.panelTitle}>System Status</Text>
          </View>
          {systemRows.map((row, i) => (
            <View key={row.key} style={[s.sysRow, i < systemRows.length - 1 && s.sysRowBorder]}>
              <Text style={s.sysKey}>{row.key}</Text>
              <Text style={[s.sysVal, { color: row.accent }]}>{row.value}</Text>
            </View>
          ))}
          {/* Memory bar */}
          <View style={s.memBarWrap}>
            <View style={s.memBarTrack}>
              <LinearGradient
                colors={[AuroraColors.state.idle.primary, AuroraColors.state.listening.primary]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[s.memBarFill, { width: '67%' }]}
              />
            </View>
          </View>
        </View>

        {/* Server config hint */}
        <View style={s.panel}>
          <View style={s.panelHeader}>
            <View style={[s.panelDot, { backgroundColor: AuroraColors.state.idle.primary }]} />
            <Text style={s.panelTitle}>Connection</Text>
          </View>
          <View style={s.sysRow}>
            <Text style={s.sysKey}>Backend</Text>
            <Text style={[s.sysVal, { color: AuroraColors.state.listening.text }]}>192.168.1.2:8000</Text>
          </View>
          <View style={s.sysRow}>
            <Text style={s.sysKey}>Encryption</Text>
            <Text style={[s.sysVal, { color: AuroraColors.text.primary }]}>Local Link</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1 },
  blob:         { position: 'absolute', width: 220, height: 220, borderRadius: 110 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, paddingTop: 58, paddingHorizontal: 22,
    paddingBottom: 16,
  },
  hamburger:    { flexDirection: 'column', gap: 4, marginRight: 6 },
  hamLine:      { width: 18, height: 1.5, borderRadius: 1, backgroundColor: AuroraColors.state.idle.primary },
  headerDot:    { width: 5, height: 5, borderRadius: 3, backgroundColor: AuroraColors.state.idle.primary },
  headerText:   { color: AuroraColors.text.secondary, fontSize: 9, letterSpacing: 2.5, fontWeight: '600' },

  scroll:       { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },

  avatarCard: {
    borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)',
    padding: 18,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    overflow: 'hidden',
  },
  avatarRing: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 1.5, borderColor: 'rgba(139,92,246,0.55)',
    backgroundColor: 'rgba(139,92,246,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: { color: '#c4b5fd', fontSize: 16, fontWeight: '600', letterSpacing: 1 },
  avatarInfo:     { flex: 1 },
  avatarName:     { color: '#ede9fe', fontSize: 16, fontWeight: '500', letterSpacing: 2 },
  avatarRole:     { color: 'rgba(139,92,246,0.55)', fontSize: 9, letterSpacing: 1.5, marginTop: 3 },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(52,211,153,0.1)',
    borderWidth: 1, borderColor: 'rgba(52,211,153,0.25)',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  activeDot:        { width: 5, height: 5, borderRadius: 3, backgroundColor: '#6ee7b7' },
  activeBadgeText:  { color: '#6ee7b7', fontSize: 8, letterSpacing: 1.5 },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  statCell: {
    flex: 1, minWidth: '22%',
    backgroundColor: 'rgba(18,14,35,0.8)',
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.12)',
    borderRadius: 14, padding: 14, alignItems: 'center',
  },
  statVal:  { color: '#a78bfa', fontSize: 20, fontWeight: '500', letterSpacing: 1 },
  statKey:  { color: AuroraColors.text.dim, fontSize: 8, letterSpacing: 1.5, marginTop: 4 },

  panel: {
    backgroundColor: 'rgba(18,14,35,0.75)',
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.1)',
    borderRadius: 18, padding: 18, overflow: 'hidden',
  },
  panelHeader:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  panelDot:     { width: 6, height: 6, borderRadius: 3 },
  panelTitle:   { color: AuroraColors.text.secondary, fontSize: 10, letterSpacing: 2.5, fontWeight: '600' },
  sysRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 9,
  },
  sysRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(139,92,246,0.07)' },
  sysKey:   { color: AuroraColors.text.dim, fontSize: 11, letterSpacing: 0.5 },
  sysVal:   { fontSize: 11, fontWeight: '500', letterSpacing: 0.5 },
  memBarWrap:   { marginTop: 6 },
  memBarTrack: {
    height: 3, backgroundColor: 'rgba(139,92,246,0.1)',
    borderRadius: 2, overflow: 'hidden',
  },
  memBarFill:   { height: '100%', borderRadius: 2 },
});