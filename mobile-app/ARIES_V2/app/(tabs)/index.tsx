import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Dimensions, StyleSheet, Text, TouchableOpacity,
  View, Alert, Modal, ScrollView, FlatList,
} from "react-native";
import Animated, {
  Easing, useAnimatedStyle, useSharedValue,
  withRepeat, withTiming, withSpring,
  interpolateColor, useDerivedValue,
} from "react-native-reanimated";
import { AuroraColors, Gradients, Radius } from "@/constants/theme";
import { useAriesStore } from "@/hooks/useAriesStore";
import { useDrawer } from "@/hooks/useDrawer";

const { width } = Dimensions.get("window");

const BASE_URL  = "http://192.168.1.2:8000";
const CHAT_URL  = `${BASE_URL}/chat`;
const ALERT_URL = `${BASE_URL}/check-alerts`;

type AriesStatus = "IDLE" | "LISTENING" | "THINKING";
type SlotOption  = { index: number; label: string };

function parseSlotOptions(text: string): SlotOption[] {
  const regex = /Option\s+(\d+):\s*([^,]+?)(?=,\s*Option\s+\d+:|\.?\s*Which|$)/gi;
  const slots: SlotOption[] = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    slots.push({ index: parseInt(match[1]), label: match[2].trim() });
  }
  return slots;
}

// ─── AURORA BACKGROUND ───────────────────────────────────────────
const AuroraBackground = () => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <View style={{
      position:'absolute', top:-80, left:-80,
      width:280, height:280, borderRadius:140,
      backgroundColor: AuroraColors.aurora.purple,
    }}/>
    <View style={{
      position:'absolute', bottom:60, right:-60,
      width:220, height:220, borderRadius:110,
      backgroundColor: AuroraColors.aurora.teal,
    }}/>
    <View style={{
      position:'absolute', top:'35%', left:'20%',
      width:200, height:200, borderRadius:100,
      backgroundColor: AuroraColors.aurora.blue,
    }}/>
  </View>
);

// ─── PARTICLE ────────────────────────────────────────────────────
const Particle = ({ index, color }: { index: number; color: string }) => {
  const translateY = useSharedValue(Math.random() * 200);
  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(-160, { duration: 6000 + Math.random() * 4000, easing: Easing.linear }),
      -1, false
    );
  }, []);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  return (
    <Animated.View style={[{
      position:"absolute", width:1.5, height:40,
      backgroundColor: color, opacity:0.18,
      left:(width/20)*index, bottom:-50, borderRadius:1,
    }, animStyle]}/>
  );
};

// ─── FREQUENCY BAR ───────────────────────────────────────────────
const FrequencyBar = ({ isSpeaking, color }: { isSpeaking: boolean; color: string }) => {
  const barHeight = useSharedValue(2);
  useEffect(() => {
    if (isSpeaking) {
      barHeight.value = withRepeat(
        withTiming(10 + Math.random() * 24, { duration: 130 }), -1, true
      );
    } else {
      barHeight.value = withSpring(2);
    }
  }, [isSpeaking]);
  const barStyle = useAnimatedStyle(() => ({
    height: barHeight.value,
    opacity: withTiming(isSpeaking ? 0.85 : 0.15),
  }));
  return (
    <Animated.View style={[{
      width:2.5, backgroundColor:color,
      borderRadius:2, marginHorizontal:2,
    }, barStyle]}/>
  );
};

// ─── SLOT PANEL ──────────────────────────────────────────────────
const SlotPanel = ({
  slots, onSelect, onDismiss,
}: {
  slots: SlotOption[];
  onSelect: (slot: SlotOption) => void;
  onDismiss: () => void;
}) => {
  if (slots.length === 0) return null;
  const C = AuroraColors.state.idle;
  return (
    <View style={styles.slotPanel}>
      <View style={styles.slotPanelHeader}>
        <View style={{ flexDirection:'row', alignItems:'center', gap:8 }}>
          <View style={[styles.slotPanelDot, { backgroundColor: C.primary }]}/>
          <Text style={[styles.slotPanelTitle, { color: C.text }]}>Available Slots</Text>
        </View>
        <Text style={styles.slotPanelHint}>tap or speak</Text>
      </View>
      <FlatList
        data={slots}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => String(item.index)}
        contentContainerStyle={styles.slotChipList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.slotChip, { borderColor:C.border, backgroundColor:C.dim }]}
            onPress={() => onSelect(item)}
          >
            <Text style={[styles.slotChipIndex, { color:C.primary }]}>{item.index}</Text>
            <Text style={styles.slotChipLabel}>{item.label}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.slotDismiss} onPress={onDismiss}>
        <Text style={styles.slotDismissText}>keep original time</Text>
      </TouchableOpacity>
    </View>
  );
};

// ─── MAIN SCREEN ─────────────────────────────────────────────────
export default function HomeScreen() {
  const { chatHistory, addMessages } = useAriesStore();
  const { open: openDrawer } = useDrawer();

  const [status, setStatus]           = useState<AriesStatus>("IDLE");
  const [isSpeaking, setIsSpeaking]   = useState(false);
  const [slotOptions, setSlotOptions] = useState<SlotOption[]>([]);

  const recording   = useRef<Audio.Recording | null>(null);
  const soundRef    = useRef<Audio.Sound | null>(null);
  const isRecording = useRef(false);

  const rotation      = useSharedValue(0);
  const pulse         = useSharedValue(0);
  const stateProgress = useSharedValue(0);

  const glowColor = useDerivedValue(() =>
    interpolateColor(
      stateProgress.value, [0,1,2],
      [
        AuroraColors.state.idle.primary,
        AuroraColors.state.listening.primary,
        AuroraColors.state.thinking.primary,
      ]
    )
  );

  const stateColors = {
    IDLE:      AuroraColors.state.idle,
    LISTENING: AuroraColors.state.listening,
    THINKING:  AuroraColors.state.thinking,
  };
  const C = stateColors[status];

  const ringLargeStyle = useAnimatedStyle(() => ({
    transform: [
      { rotateZ: `${rotation.value * 0.4}deg` },
      { scale: 1 + pulse.value * 0.08 },
    ],
    borderColor: glowColor.value,
    opacity: withTiming(status === "IDLE" ? 0.18 : 0.55, { duration:600 }),
  }));

  const ringMidStyle = useAnimatedStyle(() => ({
    transform: [
      { rotateZ: `${rotation.value * -0.6}deg` },
      { scale: 0.72 + pulse.value * 0.1 },
    ],
    borderColor: glowColor.value,
    opacity: withTiming(status === "IDLE" ? 0.22 : 0.65, { duration:600 }),
  }));

  const ringInnerStyle = useAnimatedStyle(() => ({
    borderColor: glowColor.value,
    opacity: withTiming(status === "IDLE" ? 0.3 : 0.9, { duration:400 }),
  }));

  const coreStyle = useAnimatedStyle(() => ({
    borderColor: glowColor.value,
  }));

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration:18000, easing:Easing.linear }), -1, false
    );
    return () => { soundRef.current?.unloadAsync(); };
  }, []);

  useEffect(() => {
    const target = status === "IDLE" ? 0 : status === "LISTENING" ? 1 : 2;
    stateProgress.value = withTiming(target, { duration:600 });
  }, [status]);

  const playVoiceResponse = useCallback(async (base64Audio: string) => {
    try {
      setIsSpeaking(true);
      const { sound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mp3;base64,${base64Audio.replace(/\s/g,"")}` },
        { shouldPlay:true, volume:1.0 }
      );
      soundRef.current = sound;
      sound.setOnPlaybackStatusUpdate((s) => {
        if (s.isLoaded && s.didJustFinish) {
          setIsSpeaking(false);
          sound.unloadAsync();
          soundRef.current = null;
          setStatus("IDLE");
        }
      });
    } catch (e) {
      console.error("Audio error:", e);
      setIsSpeaking(false);
      setStatus("IDLE");
    }
  }, []);

  const sendText = useCallback(async (text: string) => {
    setStatus("THINKING");
    try {
      const res  = await fetch(`${BASE_URL}/text-input`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.status === "success") {
        addMessages([
          { role:"USER",  content: text },
          { role:"ARIES", content: data.aries_text || "..." },
        ]);
        setSlotOptions([]);
        if (data.audio) await playVoiceResponse(data.audio);
      }
    } catch (_) { setStatus("IDLE"); }
  }, [playVoiceResponse]);

  useEffect(() => {
    const poll = async () => {
      try {
        const res  = await fetch(ALERT_URL);
        const data = await res.json();
        if (data.has_alert && data.audio) {
          setStatus("THINKING");
          addMessages([{ role:"ARIES (ALERT)", content: data.message }]);
          setSlotOptions([]);
          await playVoiceResponse(data.audio);
        }
      } catch (_) {}
    };
    const interval = setInterval(poll, 20000);
    return () => clearInterval(interval);
  }, [playVoiceResponse]);

  const startRecording = async () => {
    if (isRecording.current) return;
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
        setIsSpeaking(false);
      }
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) return;
      await Audio.setAudioModeAsync({ allowsRecordingIOS:true, playsInSilentModeIOS:true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        (s) => {
          if (s.metering !== undefined)
            pulse.value = withSpring(Math.max(0,(s.metering+60)/60));
        }, 100
      );
      recording.current   = rec;
      isRecording.current = true;
      setStatus("LISTENING");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (err) { console.error(err); }
  };

  const stopRecording = async () => {
    if (!recording.current || !isRecording.current) return;
    isRecording.current = false;
    setStatus("THINKING");
    await recording.current.stopAndUnloadAsync();
    const uri = recording.current.getURI();
    recording.current = null;
    pulse.value = withSpring(0);
    if (!uri) { setStatus("IDLE"); return; }

    const formData = new FormData();
    formData.append("file", { uri, name:"voice.m4a", type:"audio/m4a" } as any);

    try {
      const res  = await fetch(CHAT_URL, { method:"POST", body:formData });
      const data = await res.json();
      if (data.status === "success") {
        const ariesText = data.aries_text || "...";
        addMessages([
          { role:"USER",  content: data.user_text || "..." },
          { role:"ARIES", content: ariesText },
        ]);
        const parsed = parseSlotOptions(ariesText);
        setSlotOptions(parsed);
        if (data.audio) await playVoiceResponse(data.audio);
      }
    } catch (_) {
      Alert.alert("Neural Core Offline","Check your local server connection.");
      setStatus("IDLE");
    }
  };

  const handleSlotTap = (slot: SlotOption) => sendText(`option ${slot.index}`);
  const handleDismiss = () => sendText("no keep it");

  const orbGradient = Gradients.orb[
    status === "IDLE" ? "idle" : status === "LISTENING" ? "listening" : "thinking"
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={Gradients.background} style={StyleSheet.absoluteFill}/>
      <AuroraBackground/>

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {[...Array(20)].map((_,i) => (
          <Particle key={i} index={i} color={C.primary}/>
        ))}
      </View>

      {/* Status bar */}
      <View style={styles.vitalsContainer}>
        <TouchableOpacity
          onPress={openDrawer}
          style={styles.hamburger}
          hitSlop={{ top:10, bottom:10, left:10, right:10 }}
        >
          <View style={[styles.hamLine, { backgroundColor: C.primary }]}/>
          <View style={[styles.hamLine, { backgroundColor: C.primary, width:14 }]}/>
          <View style={[styles.hamLine, { backgroundColor: C.primary }]}/>
        </TouchableOpacity>
        <View style={[styles.dot, { backgroundColor: C.primary }]}/>
        <Text style={[styles.vitalsText, { color: C.text }]}>
          ARIES: {status} · LINKED
        </Text>
      </View>

      {/* State label */}
      <View style={styles.textContainer}>
        <Text style={[styles.subText, { color: C.primary }]}>
          Neural Interface  ·  Active
        </Text>
        <Text style={styles.mainQuestion}>
          {status === "IDLE" ? "Ready" : status === "LISTENING" ? "Listening" : "Thinking"}
        </Text>
      </View>

      {/* Orb */}
      <View style={[styles.orbContainer, slotOptions.length > 0 && { height:220 }]}>
        <Animated.View style={[styles.ring, styles.ringLarge, ringLargeStyle]}/>
        <Animated.View style={[styles.ring, styles.ringMid,   ringMidStyle]}/>
        <Animated.View style={[styles.ring, styles.ringInner, ringInnerStyle]}/>
        <Animated.View style={[styles.core, coreStyle]}>
          <LinearGradient colors={orbGradient} style={styles.coreGradient}/>
        </Animated.View>
      </View>

      {/* Bottom stack */}
      <View style={styles.bottomAreaWrapper}>
        <SlotPanel slots={slotOptions} onSelect={handleSlotTap} onDismiss={handleDismiss}/>

        <View style={styles.frequencyWrapper}>
          <Text style={[styles.freqLabel, { color:C.text, opacity: isSpeaking ? 0.6 : 0 }]}>
            Transmission Active
          </Text>
          <View style={styles.frequencyContainer}>
            {[...Array(20)].map((_,i) => (
              <FrequencyBar key={i} isSpeaking={isSpeaking} color={C.primary}/>
            ))}
          </View>
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={[styles.iconButton, { borderColor: AuroraColors.glass.border }]}
            onPress={openDrawer}
          >
            <Ionicons name="menu-outline" size={22} color={AuroraColors.text.secondary}/>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={1}
            onPressIn={startRecording}
            onPressOut={stopRecording}
            style={[styles.mainButton, {
              borderColor: status === "LISTENING" ? C.border : AuroraColors.glass.border,
              backgroundColor: C.dim,
            }]}
          >
            <BlurView intensity={25} tint="dark" style={styles.blurContainer}>
              <Text style={[styles.buttonText, { color: C.text }]}>
                {status === "LISTENING" ? "Listening..." : "Speak to Aries"}
              </Text>
            </BlurView>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconButton, { borderColor: AuroraColors.glass.border }]}
          >
            <Ionicons name="settings-outline" size={22} color={AuroraColors.text.secondary}/>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex:1, alignItems:"center", justifyContent:"space-between", paddingVertical:60 },
  vitalsContainer:  { position:"absolute", top:55, left:20, flexDirection:"row", alignItems:"center", gap:7 },
  vitalsText:       { fontSize:9, letterSpacing:1.5, fontWeight:"600" },
  dot:              { width:5, height:5, borderRadius:3 },
  hamburger:        { flexDirection:"column", gap:4, marginRight:10 },
  hamLine:          { width:18, height:1.5, borderRadius:1 },
  textContainer:    { alignItems:"center", marginTop:36 },
  subText:          { fontSize:10, letterSpacing:4, fontWeight:"700", marginBottom:10, opacity:0.75 },
  mainQuestion:     { color: AuroraColors.text.primary, fontSize:32, fontWeight:"200", letterSpacing:6 },
  orbContainer:     { width, height:300, alignItems:"center", justifyContent:"center" },
  ring:             { position:"absolute", borderWidth:1, borderRadius:1000, borderStyle:"dashed" },
  ringLarge:        { width:290, height:290 },
  ringMid:          { width:200, height:200 },
  ringInner:        { width:130, height:130, borderStyle:"solid", borderWidth:1 },
  core:             { width:88, height:88, borderRadius:44, borderWidth:1.5, overflow:"hidden" },
  coreGradient:     { width:"100%", height:"100%", borderRadius:44 },
  bottomAreaWrapper:{ width:"100%", alignItems:"center" },
  slotPanel:        { width:"91%", backgroundColor: AuroraColors.bg.card, borderWidth:1, borderColor: AuroraColors.glass.border, borderRadius: Radius.lg, paddingTop:14, paddingBottom:8, marginBottom:10 },
  slotPanelHeader:  { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingHorizontal:16, marginBottom:10 },
  slotPanelDot:     { width:6, height:6, borderRadius:3 },
  slotPanelTitle:   { fontSize:11, letterSpacing:2, fontWeight:"600" },
  slotPanelHint:    { color: AuroraColors.text.dim, fontSize:9, letterSpacing:1 },
  slotChipList:     { paddingHorizontal:12, gap:8 },
  slotChip:         { flexDirection:"row", alignItems:"center", gap:8, borderWidth:1, borderRadius: Radius.md, paddingHorizontal:14, paddingVertical:10 },
  slotChipIndex:    { fontSize:15, fontWeight:"200", width:18 },
  slotChipLabel:    { color: AuroraColors.text.primary, fontSize:11, fontWeight:"300" },
  slotDismiss:      { alignItems:"center", paddingVertical:10 },
  slotDismissText:  { color: AuroraColors.text.dim, fontSize:9, letterSpacing:1.5 },
  frequencyWrapper: { height:52, alignItems:"center", justifyContent:"center", marginBottom:6 },
  freqLabel:        { fontSize:7, letterSpacing:2, marginBottom:6, fontWeight:"600" },
  frequencyContainer:{ flexDirection:"row", alignItems:"flex-end", height:28 },
  bottomSection:    { flexDirection:"row", width:"100%", paddingHorizontal:28, alignItems:"center", gap:14, marginBottom:20 },
  mainButton:       { flex:1, height:58, borderRadius: Radius.xl, borderWidth:1, overflow:"hidden" },
  blurContainer:    { flex:1, alignItems:"center", justifyContent:"center" },
  buttonText:       { fontWeight:"600", fontSize:13, letterSpacing:1.5 },
  iconButton:       { width:52, height:52, borderRadius:26, backgroundColor: AuroraColors.glass.highlight, borderWidth:1, alignItems:"center", justifyContent:"center" },
});