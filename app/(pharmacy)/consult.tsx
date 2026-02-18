import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Stethoscope, Video, BookOpen, ShieldCheck, MessageSquare } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useLanguage } from '../../context/LanguageContext';

/**
 * Consult Screen
 *
 * Placeholder for the future expert consultation feature.
 * Displays a "Coming Soon" message with a preview of planned features
 * to build anticipation and set user expectations.
 *
 * @component
 */
export default function ConsultScreen() {
    const router = useRouter();
    const { t } = useLanguage();

    const upcomingFeatures = [
        {
            icon: Video,
            title: 'Video Consultations',
            description: 'Schedule one-on-one video calls with menstrual health experts and gynecologists.',
        },
        {
            icon: MessageSquare,
            title: 'Expert Q&A',
            description: 'Ask questions and get answers from certified healthcare professionals.',
        },
        {
            icon: BookOpen,
            title: 'Product Knowledge Base',
            description: 'Access detailed guides on sustainable menstrual products to better serve your customers.',
        },
        {
            icon: ShieldCheck,
            title: 'Certification Courses',
            description: 'Complete courses to become a certified CareSakhi health advisor and earn bonus EcoCoins.',
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color="#1F2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('aux', 'consultTitle')}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.heroSection}>
                    <LinearGradient
                        colors={['#8B5CF6', '#7C3AED']}
                        style={styles.iconContainer}
                    >
                        <Stethoscope size={48} color="#FFFFFF" />
                    </LinearGradient>
                    <Text style={styles.title}>{t('aux', 'comingSoon')}</Text>
                    <Text style={styles.description}>
                        {t('aux', 'consultDesc')}
                    </Text>
                </View>

                <View style={styles.featuresSection}>
                    <Text style={styles.sectionTitle}>What's Coming</Text>
                    {upcomingFeatures.map((feature, index) => (
                        <View key={index} style={styles.featureCard}>
                            <View style={styles.featureIconContainer}>
                                <feature.icon size={22} color="#7C3AED" />
                            </View>
                            <View style={styles.featureContent}>
                                <Text style={styles.featureTitle}>{feature.title}</Text>
                                <Text style={styles.featureDescription}>{feature.description}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <TouchableOpacity style={styles.button} onPress={() => router.back()}>
                    <Text style={styles.buttonText}>{t('aux', 'goBack')}</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F3FF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: {
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'Inter-SemiBold',
        color: '#1F2937',
    },
    scrollContent: {
        padding: 24,
        paddingBottom: 40,
    },
    heroSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    title: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
        color: '#4B5563',
        marginBottom: 12,
    },
    description: {
        fontSize: 16,
        fontFamily: 'Inter-Regular',
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 24,
    },
    featuresSection: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: 'Inter-SemiBold',
        color: '#374151',
        marginBottom: 16,
    },
    featureCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    featureIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F3F0FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    featureContent: {
        flex: 1,
    },
    featureTitle: {
        fontSize: 15,
        fontFamily: 'Inter-SemiBold',
        color: '#1F2937',
        marginBottom: 4,
    },
    featureDescription: {
        fontSize: 13,
        fontFamily: 'Inter-Regular',
        color: '#6B7280',
        lineHeight: 19,
    },
    button: {
        backgroundColor: '#8B5CF6',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 24,
        alignSelf: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
    },
});
