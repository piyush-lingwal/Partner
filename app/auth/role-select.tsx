/**
 * RoleSelectScreen — Clean, professional role selection.
 *
 * No scrolling. Warm cream background, compact title,
 * two styled role cards with dark outlines, floating sparkles.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  Dimensions,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Store,
  UserRound,
  ArrowLeft,
  Sparkles,
} from 'lucide-react-native';
import { useLanguage } from '../../context/LanguageContext';

const { width: SW, height: SH } = Dimensions.get('window');

export default function RoleSelectScreen() {
  const router = useRouter();
  const { t, language } = useLanguage();

  // ── Animations ──
  const backFade = useRef(new Animated.Value(0)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(20)).current;
  const card1Scale = useRef(new Animated.Value(0.88)).current;
  const card1Fade = useRef(new Animated.Value(0)).current;
  const orFade = useRef(new Animated.Value(0)).current;
  const card2Scale = useRef(new Animated.Value(0.88)).current;
  const card2Fade = useRef(new Animated.Value(0)).current;
  const footerFade = useRef(new Animated.Value(0)).current;

  const sparkle1 = useRef(new Animated.Value(0)).current;
  const sparkle2 = useRef(new Animated.Value(0)).current;
  const sparkle3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(backFade, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(titleFade, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.spring(titleSlide, { toValue: 0, friction: 8, tension: 50, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.spring(card1Scale, { toValue: 1, friction: 6, tension: 45, useNativeDriver: true }),
        Animated.timing(card1Fade, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      Animated.timing(orFade, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.parallel([
        Animated.spring(card2Scale, { toValue: 1, friction: 6, tension: 45, useNativeDriver: true }),
        Animated.timing(card2Fade, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      Animated.timing(footerFade, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    const breathe = (anim: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0.15, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
    };
    breathe(sparkle1, 0);
    breathe(sparkle2, 700);
    breathe(sparkle3, 1400);
  }, []);

  // ── Role confirmation state ──
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSelect = (role: string) => {
    setSelectedRole(role);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    setShowConfirm(false);
    if (selectedRole) {
      router.push({ pathname: '/auth/signup' as any, params: { role: selectedRole } });
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setSelectedRole(null);
  };

  const getRoleInfo = () => {
    if (selectedRole === 'pharmacy') {
      return {
        icon: <Store size={32} color="#DB2777" />,
        title: language === 'hi' ? 'फार्मेसी / स्टोर' : 'Pharmacy / Store',
        sub: language === 'hi' ? 'दुकान मालिक' : 'Shop Owner',
        gradient: ['#EC4899', '#DB2777'] as const,
        color: '#DB2777',
      };
    }
    return {
      icon: <UserRound size={32} color="#BE185D" />,
      title: t('auth', 'distributor'),
      sub: language === 'hi' ? 'सप्लाई पार्टनर' : 'Supply Partner',
      gradient: ['#BE185D', '#881337'] as const,
      color: '#BE185D',
    };
  };

  return (
    <View style={styles.container}>
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#FFF8F0' }]} />

      {/* Floating sparkles */}
      <Animated.View style={[styles.sparkle, { top: SH * 0.13, right: 28, opacity: sparkle1 }]}>
        <Text style={{ fontSize: 18, color: '#93C5FD' }}>✦</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle, { top: SH * 0.42, left: 16, opacity: sparkle2 }]}>
        <Text style={{ fontSize: 12, color: '#FBBF24' }}>✦</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle, { bottom: SH * 0.18, right: 20, opacity: sparkle3 }]}>
        <Text style={{ fontSize: 14, color: '#F472B6' }}>✦</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle, { bottom: SH * 0.35, left: 24, opacity: sparkle1 }]}>
        <Text style={{ fontSize: 10, color: '#A78BFA' }}>✦</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle, { top: SH * 0.58, right: 50, opacity: sparkle2 }]}>
        <Text style={{ fontSize: 9, color: '#34D399' }}>✦</Text>
      </Animated.View>

      {/* Corner blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Back */}
        <Animated.View style={[styles.backRow, { opacity: backFade }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={18} color="#1F2937" />
          </TouchableOpacity>
        </Animated.View>

        {/* Title */}
        <Animated.View style={[styles.titleSection, { opacity: titleFade, transform: [{ translateY: titleSlide }] }]}>
          <Text style={styles.title}>
            {language === 'hi' ? 'भूमिका चुनें' : 'Choose Role'}
          </Text>
          <Text style={styles.subtitle}>{t('auth', 'chooseRoleDesc')}</Text>

          {/* Care Ambassador badge */}
          <View style={styles.ambassadorBadge}>
            <Text style={styles.ambassadorEmoji}>🌟</Text>
            <View style={styles.ambassadorTextWrap}>
              <Text style={styles.ambassadorTitle}>
                {language === 'hi' ? 'केयर एम्बेसडर बनें' : 'Become a Care Ambassador'}
              </Text>
              <Text style={styles.ambassadorDesc}>
                {language === 'hi'
                  ? 'किसी भी भूमिका से जुड़ें और स्वास्थ्य सेवा में बदलाव लाएं'
                  : 'Join in any role & make a difference in healthcare'}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Cards */}
        <View style={styles.cardsArea}>
          {/* ── Pharmacy ── */}
          <Animated.View style={{ opacity: card1Fade, transform: [{ scale: card1Scale }] }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => handleSelect('pharmacy')}
              style={styles.cardTouch}
            >
              <LinearGradient
                colors={['#EC4899', '#DB2777'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGrad}
              >
                <View style={styles.decoCircleA} />
                <View style={styles.decoCircleB} />

                <View style={styles.cardSparkleR}>
                  <Sparkles size={13} color="rgba(255,255,255,0.4)" />
                </View>

                {/* Top row: icon + text */}
                <View style={styles.cardRow}>
                  <View style={styles.iconBox}>
                    <Store size={28} color="#DB2777" />
                  </View>
                  <View style={styles.cardText}>
                    <Text style={styles.cardLabel}>
                      {language === 'hi' ? 'फार्मेसी / स्टोर' : 'Pharmacy / Store'}
                    </Text>
                    <Text style={styles.cardSub}>
                      {language === 'hi' ? 'दुकान मालिक' : 'Shop Owner'}
                    </Text>
                  </View>
                </View>

                {/* Type chips */}
                <View style={styles.chipRow}>
                  {(language === 'hi'
                    ? ['मेडिकल', 'जनरल', 'लोकल स्टोर']
                    : ['Medical', 'General', 'Local Store']
                  ).map((tag, i) => (
                    <View key={i} style={styles.chipLight}>
                      <Text style={styles.chipLightText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Divider */}
          <Animated.View style={[styles.divider, { opacity: orFade }]}>
            <View style={styles.divLine} />
            <View style={styles.divBubble}>
              <Text style={styles.divText}>{language === 'hi' ? 'या' : 'or'}</Text>
            </View>
            <View style={styles.divLine} />
          </Animated.View>

          {/* ── Distributor ── */}
          <Animated.View style={{ opacity: card2Fade, transform: [{ scale: card2Scale }] }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => handleSelect('distributor')}
              style={styles.cardTouch}
            >
              <LinearGradient
                colors={['#BE185D', '#881337'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGrad}
              >
                <View style={[styles.decoCircleA, { right: undefined, left: -15, backgroundColor: 'rgba(255,255,255,0.06)' }]} />
                <View style={[styles.decoCircleB, { left: undefined, right: 30, backgroundColor: 'rgba(255,255,255,0.04)' }]} />

                <View style={styles.cardSparkleR}>
                  <Sparkles size={13} color="rgba(255,255,255,0.3)" />
                </View>

                {/* Top row: icon + text */}
                <View style={styles.cardRow}>
                  <View style={styles.iconBox}>
                    <UserRound size={28} color="#BE185D" />
                  </View>
                  <View style={styles.cardText}>
                    <Text style={styles.cardLabel}>{t('auth', 'distributor')}</Text>
                    <Text style={styles.cardSub}>
                      {language === 'hi' ? 'सप्लाई पार्टनर' : 'Supply Partner'}
                    </Text>
                  </View>
                </View>

                {/* Type chips */}
                <View style={styles.chipRow}>
                  {(language === 'hi'
                    ? ['स्टूडेंट', 'गृहिणी', 'वर्किंग पर्सन']
                    : ['Student', 'Housewife', 'Working Person']
                  ).map((tag, i) => (
                    <View key={i} style={styles.chipLight}>
                      <Text style={styles.chipLightText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Footer */}
        <Animated.View style={[styles.footer, { opacity: footerFade }]}>
          <Text style={styles.footerText}>{t('auth', 'alreadyHaveAccount')} </Text>
          <TouchableOpacity onPress={() => router.push('/auth/login')}>
            <Text style={styles.footerLink}>{t('auth', 'loginHere')}</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Role Confirmation Modal ── */}
        <Modal
          visible={showConfirm}
          transparent
          animationType="fade"
          onRequestClose={handleCancel}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              {/* Icon */}
              <View style={styles.modalIconCircle}>
                {getRoleInfo().icon}
              </View>

              {/* Title */}
              <Text style={styles.modalTitle}>{getRoleInfo().title}</Text>
              <Text style={styles.modalSub}>{getRoleInfo().sub}</Text>

              {/* Confirmation message */}
              <Text style={styles.modalMsg}>
                {language === 'hi'
                  ? 'क्या आप इस भूमिका से जुड़ना चाहते हैं?'
                  : `Continue registration as ${getRoleInfo().title}?`}
              </Text>

              {/* Buttons */}
              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={handleCancel} activeOpacity={0.7}>
                  <Text style={styles.modalCancelText}>
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.85} onPress={handleConfirm} style={{ flex: 1 }}>
                  <LinearGradient
                    colors={getRoleInfo().gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.modalConfirmBtn}
                  >
                    <Text style={styles.modalConfirmText}>
                      {language === 'hi' ? 'कन्फर्म करें' : 'Confirm'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const CARD_H = Math.min(SH * 0.22, 185);

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  sparkle: { position: 'absolute', zIndex: 10 },

  blob1: {
    position: 'absolute', bottom: -35, left: -35,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#BFDBFE', opacity: 0.18,
  },
  blob2: {
    position: 'absolute', top: -40, right: -40,
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#FBCFE8', opacity: 0.12,
  },

  // Back
  backRow: { paddingHorizontal: 22, paddingTop: 8 },
  backBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#E8E0D8',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },

  // Title
  titleSection: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 4 },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    marginTop: 4,
  },

  // Ambassador badge
  ambassadorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  ambassadorEmoji: {
    fontSize: 22,
    marginRight: 10,
  },
  ambassadorTextWrap: {
    flex: 1,
  },
  ambassadorTitle: {
    fontSize: 13,
    fontFamily: 'Inter-Bold',
    color: '#BE185D',
    marginBottom: 1,
  },
  ambassadorDesc: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },

  // Cards
  cardsArea: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: 'center',
  },
  cardTouch: {
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#2D2D2D',
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#1F2937', shadowOffset: { width: 2, height: 5 }, shadowOpacity: 0.14, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  cardGrad: {
    height: CARD_H,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  decoCircleA: {
    position: 'absolute', top: -25, right: -15,
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  decoCircleB: {
    position: 'absolute', bottom: -35, left: -20,
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  cardSparkleR: { position: 'absolute', top: 14, right: 14 },

  iconBox: {
    width: 60, height: 60, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.93)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 6 },
      android: { elevation: 3 },
    }),
  },
  cardText: {
    flex: 1, paddingLeft: 14,
  },
  cardLabel: {
    fontSize: 19,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  cardSub: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.65)',
  },

  // Chips
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chipLight: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  chipLightText: {
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
    color: 'rgba(255,255,255,0.9)',
  },

  // Divider
  divider: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 30,
  },
  divLine: { flex: 1, height: 1, backgroundColor: '#DDD0C4' },
  divBubble: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5, borderColor: '#DDD0C4',
    alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 12,
  },
  divText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#C4B5A4',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 8 : 16,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  footerLink: {
    fontSize: 13,
    fontFamily: 'Inter-Bold',
    color: '#DB2777',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24 },
      android: { elevation: 16 },
    }),
  },
  modalIconCircle: {
    width: 68, height: 68, borderRadius: 22,
    backgroundColor: '#FFF1F2',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2, borderColor: '#FCE7F3',
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  modalSub: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: '#9CA3AF',
    marginBottom: 12,
  },
  modalMsg: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 22,
    lineHeight: 20,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  modalCancelText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  modalConfirmBtn: {
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
});
