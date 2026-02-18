import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Linking,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    ChevronDown,
    ChevronUp,
    CreditCard,
    Clock,
    ShieldCheck,
    Zap,
    ShoppingBag,
    CheckCircle2,
    HelpCircle
} from 'lucide-react-native';

// ── Colors ─────────────────────────────────────────────────────
const COLORS = {
    rose50: '#FFF1F2',
    rose100: '#FFE4E6',
    rose200: '#FECDD3',
    rose500: '#F43F5E',
    rose600: '#E11D48',
    rose700: '#BE123C',
    rose900: '#881337',
    gray50: '#F9FAFB',
    gray100: '#F3F4F6',
    gray400: '#9CA3AF',
    gray500: '#6B7280',
    gray800: '#1F2937',
    gray900: '#111827',
    white: '#FFFFFF',
};

const SHADOW = {
    shadowColor: '#BE123C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
};
import { useLanguage } from '../../context/LanguageContext';

export default function PayLaterScreen() {
    const router = useRouter();
    const { t } = useLanguage();
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

    const toggleFaq = (index: number) => {
        setExpandedFaq(expandedFaq === index ? null : index);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* ── Header ────────────────────────────────────────────── */}
            <SafeAreaView style={styles.headerSafeArea} edges={['top']}>
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <ArrowLeft size={24} color={COLORS.gray900} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('payLater', 'title')}</Text>
                    <View style={{ width: 40 }} />
                </View>
            </SafeAreaView>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >

                {/* ── Hero Card ─────────────────────────────────────────── */}
                <View style={styles.heroContainer}>
                    <View style={styles.heroCard}>
                        <View style={styles.heroHeader}>
                            <View style={styles.iconContainer}>
                                <Zap size={20} color={COLORS.rose600} fill={COLORS.rose100} />
                            </View>
                            <Text style={styles.heroLabel}>{t('payLater', 'creditLimitUpto')}</Text>
                        </View>

                        <Text style={styles.heroAmount}>₹10,000</Text>

                        <View style={styles.heroFooter}>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{t('payLater', 'noHiddenFees')}</Text>
                            </View>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{t('payLater', 'interestFree')}</Text>
                            </View>
                        </View>
                    </View>
                    <Text style={styles.heroSubtext}>
                        {t('payLater', 'subtitle')}
                    </Text>
                </View>

                {/* ── Key Benefits ────────────────────────────────────── */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('payLater', 'whyUse')}</Text>
                    <View style={styles.benefitsGrid}>
                        <BenefitCard
                            icon={<Clock size={24} color={COLORS.rose600} />}
                            title={t('payLater', 'benefitInstantCash')}
                            desc={t('payLater', 'benefitInstantCashDesc')}
                        />
                        <BenefitCard
                            icon={<CreditCard size={24} color={COLORS.rose600} />}
                            title={t('payLater', 'benefitFlexible')}
                            desc={t('payLater', 'benefitFlexibleDesc')}
                        />
                        <BenefitCard
                            icon={<ShieldCheck size={24} color={COLORS.rose600} />}
                            title={t('payLater', 'benefitSecure')}
                            desc={t('payLater', 'benefitSecureDesc')}
                        />
                        <BenefitCard
                            icon={<ShoppingBag size={24} color={COLORS.rose600} />}
                            title={t('payLater', 'benefitHigherBasket')}
                            desc={t('payLater', 'benefitHigherBasketDesc')}
                        />
                    </View>
                </View>

                {/* ── How It Works ────────────────────────────────────── */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('payLater', 'howItWorks')}</Text>
                    <View style={styles.stepsContainer}>
                        <StepRow
                            number="1"
                            title={t('payLater', 'step1Title')}
                            desc={t('payLater', 'step1Desc')}
                            isLast={false}
                        />
                        <StepRow
                            number="2"
                            title={t('payLater', 'step2Title')}
                            desc={t('payLater', 'step2Desc')}
                            isLast={false}
                        />
                        <StepRow
                            number="3"
                            title={t('payLater', 'step3Title')}
                            desc={t('payLater', 'step3Desc')}
                            isLast={true}
                        />
                    </View>
                </View>

                {/* ── FAQs ────────────────────────────────────────────── */}
                <View style={[styles.section, { marginBottom: 100 }]}>
                    <Text style={styles.sectionTitle}>{t('help', 'faq')}</Text>
                    {[
                        { q: t('payLater', 'faqQ1'), a: t('payLater', 'faqA1') },
                        { q: t('payLater', 'faqQ2'), a: t('payLater', 'faqA2') },
                        { q: t('payLater', 'faqQ3'), a: t('payLater', 'faqA3') },
                        { q: t('payLater', 'faqQ4'), a: t('payLater', 'faqA4') },
                    ].map((faq, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.faqItem}
                            activeOpacity={0.7}
                            onPress={() => toggleFaq(index)}
                        >
                            <View style={styles.faqHeader}>
                                <Text style={styles.faqQuestion}>{faq.q}</Text>
                                {expandedFaq === index ? (
                                    <ChevronUp size={20} color={COLORS.gray500} />
                                ) : (
                                    <ChevronDown size={20} color={COLORS.gray500} />
                                )}
                            </View>
                            {expandedFaq === index && (
                                <Text style={styles.faqAnswer}>{faq.a}</Text>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>

            {/* ── Bottom CTA ────────────────────────────────────────── */}
            <View style={styles.bottomContainer}>
                <LinearGradient
                    colors={[COLORS.gray400, COLORS.gray500]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.ctaGradient}
                >
                    <View style={styles.ctaButton}>
                        <Text style={styles.ctaText}>{t('distributorHome', 'comingSoon')}</Text>
                    </View>
                </LinearGradient>
                <Text style={styles.secureText}>
                    <ShieldCheck size={12} color={COLORS.gray500} /> {t('payLater', 'safeAndSecure')}
                </Text>
            </View>
        </View>
    );
}

// ── Sub-Components ─────────────────────────────────────────────

const BenefitCard = ({ icon, title, desc }: { icon: any, title: string, desc: string }) => (
    <View style={styles.benefitCard}>
        <View style={styles.benefitIconBox}>
            {icon}
        </View>
        <Text style={styles.benefitTitle}>{title}</Text>
        <Text style={styles.benefitDesc}>{desc}</Text>
    </View>
);

const StepRow = ({ number, title, desc, isLast }: { number: string, title: string, desc: string, isLast: boolean }) => (
    <View style={styles.stepRow}>
        <View style={styles.stepLeft}>
            <View style={styles.stepCircle}>
                <Text style={styles.stepNumber}>{number}</Text>
            </View>
            {!isLast && <View style={styles.stepLine} />}
        </View>
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>{title}</Text>
            <Text style={styles.stepDesc}>{desc}</Text>
        </View>
    </View>
);

// ── Data ───────────────────────────────────────────────────────
// FAQs moved to translation files


// ── Styles ─────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerSafeArea: {
        backgroundColor: '#FFFFFF',
    },
    header: {
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray100,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'Inter-Bold', // Ensure this font is loaded or use system weight
        fontWeight: '700',
        color: COLORS.gray900,
    },
    scrollContent: {
        paddingBottom: 120,
    },

    // Hero
    heroContainer: {
        padding: 20,
        alignItems: 'center',
    },
    heroCard: {
        width: '100%',
        backgroundColor: COLORS.rose50,
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: COLORS.rose200,
        ...SHADOW,
    },
    heroHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    heroLabel: {
        fontSize: 14,
        color: COLORS.rose900,
        fontWeight: '600',
        fontFamily: 'Inter-Medium',
    },
    heroAmount: {
        fontSize: 42,
        fontFamily: 'Inter-Bold',
        fontWeight: '800',
        color: COLORS.rose900,
        marginBottom: 16,
        letterSpacing: -1,
    },
    heroFooter: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
    },
    tag: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    tagText: {
        fontSize: 12,
        color: COLORS.rose700,
        fontWeight: '600',
        fontFamily: 'Inter-Medium',
    },
    heroSubtext: {
        marginTop: 16,
        textAlign: 'center',
        fontSize: 14,
        color: COLORS.gray500,
        fontFamily: 'Inter-Regular',
        lineHeight: 20,
        maxWidth: '80%',
    },

    // Sections
    section: {
        marginTop: 24,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        fontFamily: 'Inter-Bold',
        color: COLORS.gray900,
        marginBottom: 16,
    },

    // Benefits
    benefitsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 12,
    },
    benefitCard: {
        width: '47%', // safer for small screens with gap
        backgroundColor: COLORS.gray50,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.gray100,
    },
    benefitIconBox: {
        marginBottom: 12,
    },
    benefitTitle: {
        fontSize: 14,
        fontWeight: '700',
        fontFamily: 'Inter-Bold',
        color: COLORS.gray900,
        marginBottom: 4,
    },
    benefitDesc: {
        fontSize: 12,
        color: COLORS.gray500,
        lineHeight: 16,
        fontFamily: 'Inter-Regular',
    },

    // How It Works
    stepsContainer: {
        paddingLeft: 8,
    },
    stepRow: {
        flexDirection: 'row',
    },
    stepLeft: {
        alignItems: 'center',
        marginRight: 16,
    },
    stepCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.rose100,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.rose200,
        zIndex: 1,
    },
    stepNumber: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.rose700,
        fontFamily: 'Inter-Bold',
    },
    stepLine: {
        width: 2,
        flex: 1,
        backgroundColor: COLORS.gray100,
        marginVertical: 4,
    },
    stepContent: {
        flex: 1,
        paddingBottom: 24,
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Inter-SemiBold',
        color: COLORS.gray900,
        marginBottom: 4,
    },
    stepDesc: {
        fontSize: 14,
        color: COLORS.gray500,
        lineHeight: 20,
        fontFamily: 'Inter-Regular',
    },

    // FAQ
    faqItem: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.gray100,
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
    },
    faqHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    faqQuestion: {
        fontSize: 15,
        fontWeight: '500',
        fontFamily: 'Inter-Medium',
        color: COLORS.gray800,
        flex: 1,
        paddingRight: 8,
    },
    faqAnswer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        fontSize: 14,
        color: COLORS.gray500,
        lineHeight: 20,
        fontFamily: 'Inter-Regular',
    },

    // Bottom CTA
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.white,
        padding: 16,
        paddingBottom: Platform.OS === 'ios' ? 32 : 24,
        borderTopWidth: 1,
        borderTopColor: COLORS.gray100,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 5,
    },
    ctaGradient: {
        borderRadius: 12,
        marginBottom: 12,
    },
    ctaButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
    },
    ctaText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Inter-Bold',
        marginRight: 8,
    },
    secureText: {
        textAlign: 'center',
        fontSize: 12,
        color: COLORS.gray500,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
