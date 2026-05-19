import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { auth } from '@/config/firebase';
import { useAriesStore } from '@/hooks/useAriesStore';
import { AuroraColors, Gradients } from '@/constants/theme';

export default function LoginScreen() {
  const router   = useRouter();
  const setUser  = useAriesStore((s) => s.setUser);

  const [mode, setMode]         = useState<'login' | 'signup'>('login');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [name, setName]         = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const P = AuroraColors.state.idle;

  // ── Email/Password handler ──
  const handleEmailAuth = async () => {
    if (!email || !password) { setError('Please fill all fields.'); return; }
    if (mode === 'signup' && !name) { setError('Please enter your name.'); return; }
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        setUser({
          uid:      cred.user.uid,
          email:    cred.user.email,
          name:     cred.user.displayName || email.split('@')[0],
          photoURL: cred.user.photoURL,
        });
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        setUser({
          uid:      cred.user.uid,
          email:    cred.user.email,
          name:     name,
          photoURL: null,
        });
      }
      router.replace('/(tabs)/');
    } catch (e: any) {
      setError(friendlyError(e.code));
    } finally {
      setLoading(false);
    }
  };

  const friendlyError = (code: string) => {
    switch (code) {
      case 'auth/user-not-found':    return 'No account found with this email.';
      case 'auth/wrong-password':    return 'Incorrect password.';
      case 'auth/email-already-in-use': return 'This email is already registered.';
      case 'auth/weak-password':     return 'Password must be at least 6 characters.';
      case 'auth/invalid-email':     return 'Please enter a valid email.';
      default:                       return 'Something went wrong. Try again.';
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={Gradients.background} style={StyleSheet.absoluteFill}/>

        {/* Aurora blobs */}
        <View style={[styles.blob, { top:-80, left:-80, backgroundColor: AuroraColors.aurora.purple }]}/>
        <View style={[styles.blob, { bottom:40, right:-60, width:200, height:200, backgroundColor: AuroraColors.aurora.teal }]}/>

        {/* Corner brackets */}
        <View style={[styles.corner, styles.cornerTL]}/>
        <View style={[styles.corner, styles.cornerTR]}/>
        <View style={[styles.corner, styles.cornerBL]}/>
        <View style={[styles.corner, styles.cornerBR]}/>

        {/* Logo */}
        <View style={styles.logoArea}>
          <View style={styles.logoRing}>
            <LinearGradient
              colors={['rgba(139,92,246,0.3)','rgba(139,92,246,0.05)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.logoHex}/>
          </View>
          <Text style={styles.logoText}>ARIES</Text>
          <Text style={styles.logoSub}>Neural AI Assistant</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <LinearGradient
            colors={['rgba(139,92,246,0.08)','rgba(139,92,246,0.02)']}
            style={StyleSheet.absoluteFill}
          />

          {/* Tab toggle */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => { setMode('login'); setError(''); }}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                Sign In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, mode === 'signup' && styles.tabActive]}
              onPress={() => { setMode('signup'); setError(''); }}
            >
              <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>
                Create Account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Name field — signup only */}
          {mode === 'signup' && (
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Your Name</Text>
              <View style={styles.inputRow}>
                <View style={styles.inputIcon}/>
                <TextInput
                  style={styles.input}
                  placeholder="What should Aries call you?"
                  placeholderTextColor={AuroraColors.text.dim}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            </View>
          )}

          {/* Email */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Email</Text>
            <View style={styles.inputRow}>
              <View style={styles.inputIcon}/>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor={AuroraColors.text.dim}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputRow}>
              <View style={[styles.inputIcon, { borderRadius: 50 }]}/>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={AuroraColors.text.dim}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>
          </View>

          {/* Error */}
          {error !== '' && (
            <View style={styles.errorBox}>
              <View style={styles.errorDot}/>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleEmailAuth}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['rgba(139,92,246,0.5)','rgba(109,40,217,0.3)']}
              start={{ x:0, y:0 }} end={{ x:1, y:0 }}
              style={styles.submitGradient}
            >
              {loading
                ? <ActivityIndicator color="#c4b5fd" size="small"/>
                : <Text style={styles.submitText}>
                    {mode === 'login' ? 'Establish Link' : 'Initialise ARIES'}
                  </Text>
              }
            </LinearGradient>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine}/>
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine}/>
          </View>

          {/* Google button */}
          <TouchableOpacity
            style={styles.googleBtn}
            activeOpacity={0.8}
            onPress={() => setError('Google Sign-In requires a dev build. Use email for now.')}
          >
            <View style={styles.googleIcon}>
              <Text style={styles.googleG}>G</Text>
            </View>
            <Text style={styles.googleText}>Continue with Google</Text>
          </TouchableOpacity>

        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerDot}/>
          <Text style={styles.footerText}>v2.0 · Encrypted Neural Link</Text>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
    backgroundColor: AuroraColors.bg.base,
  },

  blob: {
    position: 'absolute',
    width: 240, height: 240,
    borderRadius: 120,
  },

  // HUD corners
  corner: {
    position: 'absolute',
    width: 18, height: 18,
  },
  cornerTL: {
    top: 40, left: 20,
    borderTopWidth: 1.5, borderLeftWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  cornerTR: {
    top: 40, right: 20,
    borderTopWidth: 1.5, borderRightWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  cornerBL: {
    bottom: 40, left: 20,
    borderBottomWidth: 1.5, borderLeftWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  cornerBR: {
    bottom: 40, right: 20,
    borderBottomWidth: 1.5, borderRightWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.4)',
  },

  // Logo
  logoArea: {
    alignItems: 'center',
    marginBottom: 36,
  },
  logoRing: {
    width: 72, height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    overflow: 'hidden',
  },
  logoHex: {
    width: 28, height: 28,
    backgroundColor: 'rgba(139,92,246,0.5)',
    borderRadius: 5,
    transform: [{ rotate: '45deg' }],
  },
  logoText: {
    color: AuroraColors.text.primary,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 10,
    marginBottom: 4,
  },
  logoSub: {
    color: AuroraColors.text.secondary,
    fontSize: 10,
    letterSpacing: 3,
  },

  // Card
  card: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.15)',
    padding: 24,
    overflow: 'hidden',
    backgroundColor: AuroraColors.bg.card,
  },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    padding: 3,
    marginBottom: 24,
  },
  tab: {
    flex: 1, paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: 'rgba(139,92,246,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.3)',
  },
  tabText: {
    color: AuroraColors.text.dim,
    fontSize: 12, letterSpacing: 1, fontWeight: '500',
  },
  tabTextActive: {
    color: '#c4b5fd',
    fontWeight: '700',
  },

  // Fields
  fieldWrap:  { marginBottom: 16 },
  fieldLabel: {
    color: AuroraColors.text.secondary,
    fontSize: 9, letterSpacing: 2,
    fontWeight: '600', marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.15)',
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  inputIcon: {
    width: 12, height: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.4)',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    color: AuroraColors.text.primary,
    fontSize: 14,
    paddingVertical: 13,
    letterSpacing: 0.3,
  },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(248,113,113,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.2)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  errorDot: {
    width: 5, height: 5,
    borderRadius: 3,
    backgroundColor: '#f87171',
    flexShrink: 0,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 11, flex: 1, lineHeight: 16,
  },

  // Submit
  submitBtn:      { borderRadius: 14, overflow: 'hidden', marginBottom: 20 },
  submitGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.4)',
    borderRadius: 14,
  },
  submitText: {
    color: '#e9d5ff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1, height: 1,
    backgroundColor: 'rgba(139,92,246,0.1)',
  },
  dividerText: {
    color: AuroraColors.text.dim,
    fontSize: 10, letterSpacing: 1,
  },

  // Google
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  googleIcon: {
    width: 22, height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    color: '#4285F4',
    fontSize: 13,
    fontWeight: '700',
  },
  googleText: {
    color: AuroraColors.text.secondary,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 32,
  },
  footerDot: {
    width: 5, height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(110,231,183,0.5)',
  },
  footerText: {
    color: AuroraColors.text.dim,
    fontSize: 8, letterSpacing: 1.5,
  },
});