import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { OnDevicePill, PressScale, webBottom, webTop } from '@/components/ui';
import { fonts } from '@/constants/colors';
import { Role, useFamily } from '@/context/FamilyContext';
import { useColors } from '@/hooks/useColors';
import { haptic } from '@/lib/media';

const roles: { key: Role; title: string; line: string; icon: keyof typeof Feather.glyphMap }[] = [
  { key: 'grandparent', title: 'Grandparent', line: 'Big text and one-tap replies', icon: 'sun' },
  { key: 'parent', title: 'Parent', line: 'Keep everyone connected', icon: 'home' },
  { key: 'grandchild', title: 'Grandchild', line: 'Streaks, snaps and fun', icon: 'zap' },
];

export default function Onboarding() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useFamily();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [circle, setCircle] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [samples, setSamples] = useState(true);
  const [touched, setTouched] = useState(false);

  const nameOk = name.trim().length > 0;
  const circleOk = circle.trim().length > 0;
  const phoneDigits = phone.replace(/\D/g, '');
  const phoneOk = /^\+?[0-9 ()-]{7,20}$/.test(phone.trim()) && phoneDigits.length >= 7 && phoneDigits.length <= 15;

  const finish = () => {
    setTouched(true);
    if (!nameOk || !circleOk || !phoneOk || !role) { haptic.warn(); return; }
    haptic.success();
    completeOnboarding({ name: name.trim(), circleName: circle.trim(), phone: phone.trim(), role, withSamples: samples });
    router.replace('/family');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View pointerEvents="none" style={[styles.sun, { backgroundColor: c.goldSoft }]} />
      <KeyboardAwareScrollViewCompat
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top + webTop + 24, paddingBottom: insets.bottom + webBottom + 40, paddingHorizontal: 24, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        bottomOffset={24}
      >
        {step === 0 ? (
          <Animated.View key="welcome" entering={FadeIn.duration(500)} exiting={FadeOut.duration(200)} style={styles.welcome}>
            <View style={styles.welcomeCenter}>
              <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.logoWrap}>
                <Image source={require('@/assets/images/generations-logo.png')} style={styles.logo} contentFit="contain" accessibilityLabel="Generations family logo" />
              </Animated.View>
              <Animated.Text entering={FadeInDown.delay(220)} style={[styles.tagline, { color: c.foreground }]}>
                Bridge the distance,{'\n'}strengthen the bond
              </Animated.Text>
              <Animated.View entering={FadeInDown.delay(300)} style={styles.demoNote}>
                <OnDevicePill />
                <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 19, color: c.mutedForeground, textAlign: 'center' }}>
                  Demo account · no text message will be sent
                </Text>
              </Animated.View>
            </View>
            <PressScale onPress={() => setStep(1)} style={[styles.cta, { backgroundColor: c.primary }]} accessibilityRole="button" testID="start">
              <Text style={[styles.ctaText, { color: c.primaryForeground }]}>Set up this device</Text>
              <Feather name="arrow-right" size={22} color={c.primaryForeground} />
            </PressScale>
          </Animated.View>
        ) : (
          <Animated.View key="form" entering={FadeIn.duration(400)} style={{ gap: 22 }}>
            <Pressable onPress={() => setStep(0)} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} accessibilityRole="button">
              <Feather name="chevron-left" size={20} color={c.primary} />
              <Text style={{ fontFamily: fonts.bodyBold, color: c.primary, fontSize: 15 }}>Back</Text>
            </Pressable>
            <Text style={[styles.title, { color: c.foreground }]}>Create your place in the family.</Text>

            <View style={{ gap: 8 }}>
              <Text style={[styles.label, { color: c.foreground }]}>Phone number</Text>
              <TextInput value={phone} onChangeText={setPhone} placeholder="Use a test number" placeholderTextColor={c.mutedForeground} keyboardType="phone-pad" returnKeyType="next" maxLength={20}
                style={[styles.input, { backgroundColor: c.card, borderColor: touched && !phoneOk ? c.destructive : c.border, color: c.foreground }]} testID="phone-input" accessibilityLabel="Demo phone number" />
              <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: c.mutedForeground }}>Demo only: no SMS is sent, and this number is saved on this device. Use a test number, not your real number.</Text>
              {touched && !phoneOk ? <Text style={[styles.err, { color: c.destructive }]}>Enter a valid demo number with at least 7 digits.</Text> : null}
            </View>

            <View style={{ gap: 8 }}>
              <Text style={[styles.label, { color: c.foreground }]}>Your first name</Text>
              <TextInput value={name} onChangeText={setName} placeholder="e.g. Rosa" placeholderTextColor={c.mutedForeground} autoCapitalize="words" returnKeyType="next" maxLength={30}
                style={[styles.input, { backgroundColor: c.card, borderColor: touched && !nameOk ? c.destructive : c.border, color: c.foreground }]} testID="name-input" accessibilityLabel="Your first name" />
              {touched && !nameOk ? <Text style={[styles.err, { color: c.destructive }]}>Please add your first name.</Text> : null}
            </View>

            <View style={{ gap: 8 }}>
              <Text style={[styles.label, { color: c.foreground }]}>Family circle name</Text>
              <TextInput value={circle} onChangeText={setCircle} placeholder="e.g. The Okafor Family" placeholderTextColor={c.mutedForeground} autoCapitalize="words" returnKeyType="done" maxLength={40}
                style={[styles.input, { backgroundColor: c.card, borderColor: touched && !circleOk ? c.destructive : c.border, color: c.foreground }]} testID="circle-input" accessibilityLabel="Family circle name" />
              {touched && !circleOk ? <Text style={[styles.err, { color: c.destructive }]}>Give your circle a name. You can change it later.</Text> : null}
            </View>

            <View style={{ gap: 10 }}>
              <Text style={[styles.label, { color: c.foreground }]}>I am a...</Text>
              {roles.map((r) => {
                const on = role === r.key;
                return (
                  <PressScale key={r.key} onPress={() => setRole(r.key)} accessibilityRole="radio" accessibilityState={{ selected: on }} testID={`role-${r.key}`}
                    style={[styles.role, { backgroundColor: on ? c.primary : c.card, borderColor: on ? c.primary : touched && !role ? c.destructive : c.border }]}>
                    <View style={[styles.roleIcon, { backgroundColor: on ? 'rgba(255,249,238,0.18)' : c.goldSoft }]}>
                      <Feather name={r.icon} size={22} color={on ? c.accent : c.secondaryForeground} />
                    </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                       <Text style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 24, flexShrink: 1, color: on ? c.primaryForeground : c.foreground }}>{r.title}</Text>
                       <Text style={{ fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, flexShrink: 1, color: on ? c.primaryForeground : c.mutedForeground }}>{r.line}</Text>
                    </View>
                    <Feather name={on ? 'check-circle' : 'circle'} size={22} color={on ? c.accent : c.border} />
                  </PressScale>
                );
              })}
              {touched && !role ? <Text style={[styles.err, { color: c.destructive }]}>Choose a role so we can shape the app for you.</Text> : null}
            </View>

            <View style={[styles.sampleRow, { backgroundColor: c.muted }]}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontFamily: fonts.bodyBlack, fontSize: 15, lineHeight: 20, flexShrink: 1, color: c.foreground }}>Show a sample family</Text>
                <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 19, flexShrink: 1, color: c.mutedForeground }}>Demo relatives and posts, clearly labeled. Remove them any time in Settings.</Text>
              </View>
              <Switch value={samples} onValueChange={setSamples} trackColor={{ true: c.primary, false: c.border }} thumbColor={c.card} accessibilityLabel="Show sample family" />
            </View>

            <PressScale onPress={finish} style={[styles.cta, { backgroundColor: c.primary }]} accessibilityRole="button" testID="finish">
              <Text style={[styles.ctaText, { color: c.primaryForeground }]}>Create demo account</Text>
              <Feather name="arrow-right" size={22} color={c.primaryForeground} />
            </PressScale>
          </Animated.View>
        )}
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  sun: { position: 'absolute', width: 420, height: 420, borderRadius: 210, top: -180, right: -160 },
  welcome: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingTop: 24, paddingBottom: 8, gap: 24 },
  welcomeCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, width: '100%' },
  logoWrap: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  logo: { width: '100%', maxWidth: 292, aspectRatio: 512 / 514 },
  demoNote: { alignItems: 'center', gap: 8, maxWidth: 300 },
  hero: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46, letterSpacing: -1 },
  tagline: { fontFamily: fonts.bodyBlack, fontSize: 26, lineHeight: 34, textAlign: 'center', letterSpacing: -0.4 },
  sub: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25 },
  deviceCard: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 10 },
  cta: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 60, borderRadius: 999 },
  ctaText: { fontFamily: fonts.bodyBlack, fontSize: 18, lineHeight: 24, flexShrink: 1, textAlign: 'center' },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.5, flexShrink: 1 },
  label: { fontFamily: fonts.bodyBlack, fontSize: 15 },
  input: { borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, minHeight: 56, minWidth: 0, fontFamily: fonts.bodySemi, fontSize: 18, lineHeight: 24, textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false },
  err: { fontFamily: fonts.bodySemi, fontSize: 13 },
  role: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, borderWidth: 1.5 },
  roleIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  sampleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18 },
});
