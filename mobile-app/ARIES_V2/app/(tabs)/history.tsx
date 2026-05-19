import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDrawer } from '@/hooks/useDrawer';
import { AuroraColors, Gradients } from '@/constants/theme';
import { useAriesStore } from '@/hooks/useAriesStore';

const { chatHistory } = useAriesStore();
// Use chatHistory instead of SAMPLE in the ScrollView

const SAMPLE = [
  { role: 'USER', content: 'Hello, Aries!' },
  { role: 'ARIES', content: 'Hi there!' },
  { role: 'ALERT', content: 'Warning: Something happened.' },
  // Add more items as needed
];

export default function HistoryScreen() {
  const { open: openDrawer } = useDrawer();

  return (
    <View style={s.container}>
      <LinearGradient colors={Gradients.background} style={StyleSheet.absoluteFill} />
      <View style={[s.blob, { top: -60, right: -60, backgroundColor: 'rgba(109,40,217,0.1)' }]} />
      <View style={[s.blob, { bottom: 60, left: -40, width: 160, height: 160, backgroundColor: 'rgba(13,148,136,0.07)' }]} />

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
        <Text style={s.headerText}>Neural Logs</Text>
        <View style={s.countBadge}>
          <Text style={s.countText}>{SAMPLE.length}</Text>
        </View>
      </View>

      {/* Aurora top glow strip */}
      <LinearGradient
        colors={['rgba(109,40,217,0.12)', 'transparent']}
        style={s.topGlow}
      />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {SAMPLE.map((item, i) => {
          const isUser  = item.role === 'USER';
          const isAlert = item.role.includes('ALERT');
          const accent  = isUser  ? AuroraColors.state.idle
                        : isAlert ? { primary: '#fb923c', text: '#fdba74', border: 'rgba(251,146,60,0.3)', dim: 'rgba(251,146,60,0.08)' }
                        : AuroraColors.state.listening;

          return (
            <View
              key={i}
              style={[
                s.bubble,
                isUser ? s.bubbleUser : s.bubbleAries,
                { borderColor: accent.border ?? accent.primary + '44' },
              ]}
            >
              <LinearGradient
                colors={[(accent.dim ?? 'transparent') as string, 'transparent'] as [string, string]}
                style={StyleSheet.absoluteFill}
              />
              <Text style={[s.bubbleRole, { color: accent.text ?? accent.primary }]}>
                {item.role}
              </Text>
              <Text style={s.bubbleText}>{item.content}</Text>
            </View>
          );
        })}

        {SAMPLE.length === 0 && (
          <View style={s.empty}>
            <View style={s.emptyOrb} />
            <Text style={s.emptyText}>No transmissions yet.</Text>
            <Text style={s.emptySub}>Start speaking to Aries to see your conversation log here.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  blob:      { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  topGlow:   { position: 'absolute', top: 0, left: 0, right: 0, height: 120 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, paddingTop: 58, paddingHorizontal: 22,
    paddingBottom: 16,
  },
  hamburger:  { flexDirection: 'column', gap: 4, marginRight: 6 },
  hamLine:    { width: 18, height: 1.5, borderRadius: 1, backgroundColor: AuroraColors.state.idle.primary },
  headerDot:  { width: 5, height: 5, borderRadius: 3, backgroundColor: AuroraColors.state.idle.primary },
  headerText: { color: AuroraColors.text.secondary, fontSize: 9, letterSpacing: 2.5, fontWeight: '600', flex: 1 },
  countBadge: {
    backgroundColor: 'rgba(139,92,246,0.12)',
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.25)',
    borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2,
  },
  countText:  { color: '#a78bfa', fontSize: 9, fontWeight: '600' },

  scroll: { paddingHorizontal: 18, paddingBottom: 40, paddingTop: 8, gap: 10 },

  bubble: {
    borderRadius: 16, borderWidth: 1,
    padding: 14, overflow: 'hidden',
  },
  bubbleUser:  { marginRight: 30 },
  bubbleAries: { marginLeft: 30 },
  bubbleRole: {
    fontSize: 8, fontWeight: '700',
    letterSpacing: 2, marginBottom: 6,
  },
  bubbleText: {
    color: AuroraColors.text.primary,
    fontSize: 13, fontWeight: '300', lineHeight: 20,
  },

  empty:    { flex: 1, alignItems: 'center', paddingTop: 80, gap: 16 },
  emptyOrb: {
    width: 60, height: 60, borderRadius: 30,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)',
    backgroundColor: 'rgba(139,92,246,0.05)',
  },
  emptyText: {
    color: AuroraColors.text.secondary,
    fontSize: 14, letterSpacing: 2,
  },
  emptySub: {
    color: AuroraColors.text.dim,
    fontSize: 11, textAlign: 'center',
    lineHeight: 18, paddingHorizontal: 40,
  },
});