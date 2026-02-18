/**
 * SignupScreen — Generic/Legacy signup controller.
 *
 * @deprecated Prefer `pharmacy-signup.tsx` and `distributor-signup.tsx` for role-specific flows.
 *
 * Previously handled the entire signup flow including role selection and data entry.
 * Kept for reference or fallback, but modern flow uses `RoleSelectScreen` -> Specific Form.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Animated,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    Store,
    Building2,
    FileText,
    Gift,
    ArrowRight,
    Info,
    Package,
    ChevronRight,
} from 'lucide-react-native';
import { colors } from '../../theme';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole } from '../../services/types';
import { supabase } from '../../services/supabase';
import { Picker } from '@react-native-picker/picker';

const INDIAN_STATES = [
    'Select State',
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

// ── Custom Input ──
function FormInput({
    label, placeholder, value, onChangeText, error, icon: Icon,
    keyboardType, autoCapitalize, maxLength, multiline, optional,
}: {
    label: string; placeholder: string; value: string; onChangeText: (t: string) => void;
    error?: string; icon: any; keyboardType?: any; autoCapitalize?: any;
    maxLength?: number; multiline?: boolean; optional?: boolean;
}) {
    return (
        <View style={inputStyles.wrapper}>
            <View style={inputStyles.labelRow}>
                <Text style={inputStyles.label}>{label}</Text>
                {optional && <Text style={inputStyles.optionalTag}>Optional</Text>}
            </View>
            <View style={[inputStyles.container, error ? inputStyles.containerError : null]}>
                <View style={inputStyles.iconBg}>
                    <Icon size={16} color={error ? '#EF4444' : '#EC4899'} />
                </View>
                <TextInput
                    style={[inputStyles.input, multiline && { minHeight: 60, textAlignVertical: 'top' }]}
                    placeholder={placeholder}
                    placeholderTextColor="#D1D5DB"
                    value={value}
                    onChangeText={onChangeText}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    maxLength={maxLength}
                    multiline={multiline}
                />
            </View>
            {error ? <Text style={inputStyles.error}>{error}</Text> : null}
        </View>
    );
}

const inputStyles = StyleSheet.create({
    wrapper: { marginBottom: 14 },
    labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
    label: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: '#374151' },
    optionalTag: {
        fontSize: 10, fontFamily: 'Inter-Medium', color: '#EC4899',
        backgroundColor: '#FDF2F8', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
    },
    container: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#FAFAFA', borderRadius: 14,
        borderWidth: 1.5, borderColor: '#F3F4F6', paddingHorizontal: 12,
    },
    containerError: { borderColor: '#FECACA', backgroundColor: '#FEF2F2' },
    iconBg: {
        width: 32, height: 32, borderRadius: 10,
        backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 10,
    },
    input: {
        flex: 1, fontSize: 14, fontFamily: 'Inter-Medium', color: '#1F2937', paddingVertical: 14,
    },
    error: { fontSize: 12, fontFamily: 'Inter-Medium', color: '#EF4444', marginTop: 4, marginLeft: 4 },
});

// ── Main ──
export default function SignupScreen() {
    const params = useLocalSearchParams<{ role: UserRole }>();
    const role = params.role || 'pharmacy';
    const router = useRouter();
    const { showToast } = useToast();
    const { t } = useLanguage();

    // Two-step wizard: Step 1 = identity (name, email, phone),
    // Step 2 = location + role-specific fields. This reduces cognitive
    // load and lets us check for duplicate accounts before users fill
    // everything out.
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: 'Select State',
        shopName: '',
        licenseNumber: '',
        referralCode: '',
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const fadeIn = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(slideUp, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();
    }, []);

    // Clears per-field errors on input to provide instant feedback
    const update = (key: string, value: string) => {
        setFormData((p) => ({ ...p, [key]: value }));
        setErrors((p) => ({ ...p, [key]: '' }));
    };

    const validateStep1 = (): boolean => {
        const e: Record<string, string> = {};
        if (!formData.name.trim()) e.name = t('auth', 'nameRequired');
        else if (formData.name.trim().length < 2) e.name = t('auth', 'nameMinLength');
        if (!formData.email.trim()) e.email = t('auth', 'emailRequired');
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = t('auth', 'pleaseEnterValidEmail');
        if (!formData.phone.trim()) e.phone = t('auth', 'phoneRequired');
        else if (!/^\d{10}$/.test(formData.phone)) e.phone = t('auth', 'validPhone');
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const validateStep2 = (): boolean => {
        const e: Record<string, string> = {};
        if (!formData.address.trim()) e.address = t('auth', 'addressRequired');
        else if (formData.address.trim().length < 10) e.address = t('auth', 'addressMinLength');
        if (!formData.city.trim()) e.city = t('auth', 'cityRequired');
        if (formData.state === 'Select State') e.state = t('auth', 'selectState');
        if (role === 'pharmacy' && !formData.shopName.trim()) e.shopName = t('auth', 'shopNameRequired');
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    // Step 1 → Step 2 transition: validate identity fields, then check
    // Supabase for existing accounts BEFORE letting user proceed.
    // This avoids the frustration of filling out everything only to learn
    // the email is already registered.
    const handleContinue = async () => {
        if (!validateStep1()) return;

        setLoading(true);
        try {
            const emailLower = formData.email.toLowerCase().trim();

            // Server-side duplicate check via Supabase RPC (more reliable than client-side)
            const { data: checkResult, error: checkError } = await supabase
                .rpc('check_existing_user', { p_email: emailLower, p_phone: formData.phone });

            if (checkError) {
                console.error('Duplicate check error:', checkError);
                setErrors({ email: t('auth', 'unableToVerifyEmail') });
                setLoading(false);
                return;
            }
            if (checkResult) {
                if (checkResult.email_exists) {
                    setErrors({ email: t('auth', 'emailAlreadyRegistered') });
                    showToast(t('auth', 'emailAlreadyRegistered'), 'error');
                    setLoading(false);
                    return;
                }
                if (checkResult.phone_exists) {
                    setErrors({ phone: t('auth', 'phoneAlreadyRegistered') });
                    showToast(t('auth', 'phoneAlreadyRegistered'), 'error');
                    setLoading(false);
                    return;
                }
            }

            // Reset animation values so step 2 slides in fresh
            fadeIn.setValue(0);
            slideUp.setValue(20);
            setCurrentStep(2);
            Animated.parallel([
                Animated.timing(fadeIn, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.timing(slideUp, { toValue: 0, duration: 400, useNativeDriver: true }),
            ]).start();
        } catch (err: any) {
            setErrors({ email: err.message || t('auth', 'somethingWentWrong') });
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        if (currentStep === 2) {
            fadeIn.setValue(0);
            slideUp.setValue(20);
            setCurrentStep(1);
            setErrors({});
            Animated.parallel([
                Animated.timing(fadeIn, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.timing(slideUp, { toValue: 0, duration: 400, useNativeDriver: true }),
            ]).start();
        } else {
            router.back();
        }
    };

    const handleSignup = async () => {
        if (!validateStep2()) return;
        setLoading(true);
        setErrors({});
        try {
            const emailLower = formData.email.toLowerCase().trim();

            // shouldCreateUser:true enables account creation during signup.
            // User metadata is attached here so the DB trigger can populate
            // the profile with role, name, and phone on first login.
            const { error } = await supabase.auth.signInWithOtp({
                email: emailLower,
                options: {
                    shouldCreateUser: true,
                    data: {
                        name: formData.name,
                        role,
                        phone: formData.phone,
                        address: formData.address,
                        city: formData.city,
                        state: formData.state,
                        shop_name: role === 'pharmacy' ? formData.shopName : '',
                        license_number: role === 'pharmacy' ? formData.licenseNumber : '',
                        referral_code: role === 'distributor' ? formData.referralCode : '',
                    },
                },
            });
            if (error) {
                setErrors({ general: error.message });
                showToast(error.message, 'error');
            } else {
                showToast(t('auth', 'verificationCodeSent'), 'success');
                // Forward all form fields to OTP screen as params so it can
                // complete the profile after verification succeeds
                router.push({
                    pathname: '/auth/otp',
                    params: {
                        email: formData.email.toLowerCase().trim(),
                        role,
                        name: formData.name,
                        phone: formData.phone,
                        address: formData.address,
                        city: formData.city,
                        state: formData.state,
                        shopName: role === 'pharmacy' ? formData.shopName : '',
                        licenseNumber: role === 'pharmacy' ? formData.licenseNumber : '',
                        referralCode: formData.referralCode || '',
                    },
                });
            }
        } catch (err: any) {
            const msg = err.message || t('auth', 'somethingWentWrong');
            setErrors({ general: msg });
            showToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const RoleIcon = role === 'pharmacy' ? Store : Package;
    const roleLabel = role === 'pharmacy' ? t('auth', 'pharmacy') : t('auth', 'distributor');

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#FFFFFF', '#FDF2F8', '#FCE7F3'] as const}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.blob1} />
            <View style={styles.blob2} />

            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    {/* Back — sticky above scroll */}
                    <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
                        <ArrowLeft size={22} color="#BE185D" />
                    </TouchableOpacity>

                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >

                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.headerIconBg}>
                                <RoleIcon size={24} color="#DB2777" />
                            </View>
                            <Text style={styles.title}>{roleLabel} {t('auth', 'registration')}</Text>
                            <Text style={styles.subtitle}>
                                {currentStep === 1
                                    ? t('auth', 'enterBasicDetails')
                                    : t('auth', 'completeProfile')}
                            </Text>
                        </View>

                        {/* Step Indicator */}
                        <View style={styles.stepBar}>
                            <View style={styles.stepPill}>
                                <View style={[styles.stepNum, styles.stepNumActive]}>
                                    <Text style={styles.stepNumText}>1</Text>
                                </View>
                                <Text style={[styles.stepLabel, currentStep === 1 && styles.stepLabelActive]}>
                                    {t('auth', 'basicInfo')}
                                </Text>
                            </View>
                            <View style={[styles.stepConnector, currentStep >= 2 && styles.stepConnectorActive]} />
                            <View style={styles.stepPill}>
                                <View style={[styles.stepNum, currentStep >= 2 && styles.stepNumActive]}>
                                    <Text style={[styles.stepNumText, currentStep < 2 && { color: '#D1D5DB' }]}>2</Text>
                                </View>
                                <Text style={[styles.stepLabel, currentStep === 2 && styles.stepLabelActive]}>
                                    {t('auth', 'details')}
                                </Text>
                            </View>
                        </View>

                        {/* Form Card */}
                        <Animated.View
                            style={[styles.formCard, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}
                        >
                            {currentStep === 1 ? (
                                <>
                                    <Text style={styles.sectionTitle}>{t('auth', 'personalInfo')}</Text>
                                    <FormInput
                                        label={t('auth', 'fullName')} placeholder={t('auth', 'enterFullName')}
                                        value={formData.name} onChangeText={(t) => update('name', t)}
                                        error={errors.name} icon={User}
                                    />
                                    <FormInput
                                        label={t('auth', 'emailAddress')} placeholder={t('auth', 'emailPlaceholder')}
                                        value={formData.email} onChangeText={(t) => update('email', t.toLowerCase().trim())}
                                        error={errors.email} icon={Mail} keyboardType="email-address" autoCapitalize="none"
                                    />
                                    <FormInput
                                        label={t('auth', 'mobileNumber')} placeholder={t('auth', 'enterMobile')}
                                        value={formData.phone}
                                        onChangeText={(t) => update('phone', t.replace(/[^0-9]/g, '').slice(0, 10))}
                                        error={errors.phone} icon={Phone} keyboardType="phone-pad" maxLength={10}
                                    />

                                    <TouchableOpacity
                                        style={styles.continueBtn}
                                        onPress={handleContinue}
                                        activeOpacity={0.85}
                                    >
                                        <LinearGradient
                                            colors={['#DB2777', '#EC4899'] as const}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={styles.continueBtnGradient}
                                        >
                                            <Text style={styles.continueBtnText}>{t('common', 'continue')}</Text>
                                            <View style={styles.continueBtnArrow}>
                                                <ChevronRight size={16} color="#DB2777" />
                                            </View>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <>
                                    {/* Role-specific */}
                                    {role === 'pharmacy' && (
                                        <>
                                            <Text style={styles.sectionTitle}>{t('auth', 'businessDetails')}</Text>
                                            <FormInput
                                                label={t('auth', 'shopName')} placeholder={t('auth', 'enterShopName')}
                                                value={formData.shopName} onChangeText={(t) => update('shopName', t)}
                                                error={errors.shopName} icon={Store}
                                            />
                                        </>
                                    )}

                                    <Text style={styles.sectionTitle}>{t('auth', 'location')}</Text>
                                    <FormInput
                                        label={t('auth', 'address')} placeholder={t('auth', 'enterAddress')}
                                        value={formData.address} onChangeText={(t) => update('address', t)}
                                        error={errors.address} icon={MapPin} multiline
                                    />
                                    <View style={styles.row}>
                                        <View style={{ flex: 1 }}>
                                            <FormInput
                                                label={t('auth', 'city')} placeholder={t('auth', 'city')}
                                                value={formData.city} onChangeText={(t) => update('city', t)}
                                                error={errors.city} icon={Building2}
                                            />
                                        </View>
                                        <View style={{ width: 12 }} />
                                        <View style={{ flex: 1 }}>
                                            {/* State Picker */}
                                            <View style={inputStyles.wrapper}>
                                                <View style={inputStyles.labelRow}>
                                                    <Text style={inputStyles.label}>{t('auth', 'state')}</Text>
                                                </View>
                                                <View style={[
                                                    styles.pickerContainer,
                                                    errors.state ? { borderColor: '#FECACA', backgroundColor: '#FEF2F2' } : {},
                                                ]}>
                                                    <Picker
                                                        selectedValue={formData.state}
                                                        onValueChange={(v) => update('state', v)}
                                                        style={styles.picker}
                                                    >
                                                        {INDIAN_STATES.map((s) => (
                                                            <Picker.Item key={s} label={s} value={s} enabled={s !== 'Select State'} />
                                                        ))}
                                                    </Picker>
                                                </View>
                                                {errors.state ? <Text style={inputStyles.error}>{errors.state}</Text> : null}
                                            </View>
                                        </View>
                                    </View>

                                    {/* Optional Section */}
                                    <View style={styles.sectionDivider} />
                                    <Text style={styles.sectionTitle}>{t('auth', 'additionalInfo')}</Text>

                                    {role === 'pharmacy' && (
                                        <FormInput
                                            label={t('auth', 'licenseNumber')} placeholder="e.g. DL-20-1234567"
                                            value={formData.licenseNumber}
                                            onChangeText={(t) => update('licenseNumber', t)}
                                            icon={FileText} optional
                                        />
                                    )}

                                    <FormInput
                                        label={role === 'pharmacy' ? t('auth', 'distributorCouponCode') : t('auth', 'referralCode')}
                                        placeholder={t('auth', 'enterCode')}
                                        value={formData.referralCode}
                                        onChangeText={(t) => update('referralCode', t.toUpperCase())}
                                        icon={Gift} optional maxLength={8} autoCapitalize="characters"
                                    />

                                    {/* Info tip */}
                                    <View style={styles.infoTip}>
                                        <Info size={14} color="#EC4899" />
                                        <Text style={styles.infoTipText}>
                                            {role === 'pharmacy'
                                                ? t('auth', 'couponCodeTip')
                                                : t('auth', 'referralCodeTip')}
                                        </Text>
                                    </View>

                                    {errors.general ? (
                                        <View style={styles.errorBox}>
                                            <Text style={styles.errorBoxText}>{errors.general}</Text>
                                        </View>
                                    ) : null}

                                    {/* Submit */}
                                    <TouchableOpacity
                                        style={[styles.submitBtn, loading && { opacity: 0.6 }]}
                                        onPress={handleSignup}
                                        disabled={loading}
                                        activeOpacity={0.85}
                                    >
                                        <LinearGradient
                                            colors={loading ? ['#F9A8D4', '#F9A8D4'] as const : ['#DB2777', '#EC4899'] as const}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={styles.submitGradient}
                                        >
                                            <Text style={styles.submitText}>
                                                {loading ? t('auth', 'sendingOTP') : t('auth', 'sendVerificationCode')}
                                            </Text>
                                            {!loading && (
                                                <View style={styles.submitArrow}>
                                                    <ArrowRight size={16} color="#DB2777" />
                                                </View>
                                            )}
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </>
                            )}
                        </Animated.View>

                        {/* Footer */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>{t('auth', 'alreadyHaveAccount')} </Text>
                            <TouchableOpacity onPress={() => router.replace('/auth/login')}>
                                <Text style={styles.footerLink}>{t('auth', 'signIn')}</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    safe: { flex: 1 },
    blob1: {
        position: 'absolute', top: -60, right: -40,
        width: 200, height: 200, borderRadius: 100,
        backgroundColor: '#F9A8D4', opacity: 0.12,
    },
    blob2: {
        position: 'absolute', bottom: 40, left: -60,
        width: 160, height: 160, borderRadius: 80,
        backgroundColor: '#EC4899', opacity: 0.06,
    },
    scrollContent: {
        flexGrow: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 32,
    },

    // Back
    backBtn: {
        width: 44, height: 44, borderRadius: 14,
        backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16, marginLeft: 24, marginTop: 12,
        ...Platform.select({
            ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
            android: { elevation: 3 },
        }),
    },

    // Header
    header: { alignItems: 'center', marginBottom: 20 },
    headerIconBg: {
        width: 56, height: 56, borderRadius: 18,
        backgroundColor: '#FCE7F3', alignItems: 'center', justifyContent: 'center',
        marginBottom: 12,
    },
    title: { fontSize: 24, fontFamily: 'Inter-Bold', color: '#1F2937', marginBottom: 4 },
    subtitle: { fontSize: 14, fontFamily: 'Inter-Regular', color: '#9CA3AF' },

    // Step indicator
    stepBar: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        marginBottom: 24,
    },
    stepPill: { alignItems: 'center', gap: 4 },
    stepNum: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
    },
    stepNumActive: { backgroundColor: '#EC4899' },
    stepNumText: { fontSize: 12, fontFamily: 'Inter-Bold', color: '#FFFFFF' },
    stepLabel: { fontSize: 11, fontFamily: 'Inter-Medium', color: '#D1D5DB' },
    stepLabelActive: { color: '#EC4899' },
    stepConnector: {
        width: 40, height: 2, backgroundColor: '#E5E7EB',
        marginHorizontal: 12, marginBottom: 16,
    },
    stepConnectorActive: { backgroundColor: '#EC4899' },

    // Form card
    formCard: {
        backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20,
        ...Platform.select({
            ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 16 },
            android: { elevation: 4 },
        }),
    },
    sectionTitle: {
        fontSize: 13, fontFamily: 'Inter-Bold', color: '#BE185D',
        textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14,
    },
    sectionDivider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 18 },
    row: { flexDirection: 'row' },

    // Picker
    pickerContainer: {
        backgroundColor: '#FAFAFA', borderRadius: 14,
        borderWidth: 1.5, borderColor: '#F3F4F6', overflow: 'hidden',
    },
    picker: { height: 50 },

    // Info tip
    infoTip: {
        flexDirection: 'row', alignItems: 'flex-start',
        backgroundColor: '#FDF2F8', borderRadius: 12, padding: 12, gap: 8, marginBottom: 18,
    },
    infoTipText: {
        flex: 1, fontSize: 12, fontFamily: 'Inter-Regular', color: '#9CA3AF', lineHeight: 18,
    },

    // Error
    errorBox: {
        backgroundColor: '#FEF2F2', borderRadius: 10,
        paddingVertical: 10, paddingHorizontal: 14, marginBottom: 14,
        borderWidth: 1, borderColor: '#FECACA',
    },
    errorBoxText: { fontSize: 13, fontFamily: 'Inter-Medium', color: '#DC2626', textAlign: 'center' },

    // Continue button
    continueBtn: {
        borderRadius: 14, overflow: 'hidden', marginTop: 4,
        ...Platform.select({
            ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
            android: { elevation: 6 },
        }),
    },
    continueBtnGradient: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 16, paddingHorizontal: 20,
    },
    continueBtnText: {
        fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF', flex: 1, textAlign: 'center',
    },
    continueBtnArrow: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    },

    // Submit
    submitBtn: {
        borderRadius: 14, overflow: 'hidden',
        ...Platform.select({
            ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
            android: { elevation: 6 },
        }),
    },
    submitGradient: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 16, paddingHorizontal: 20,
    },
    submitText: {
        fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF', flex: 1, textAlign: 'center',
    },
    submitArrow: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    },

    // Footer
    footer: {
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    },
    footerText: { fontSize: 14, fontFamily: 'Inter-Regular', color: '#9CA3AF' },
    footerLink: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: '#EC4899' },
});
