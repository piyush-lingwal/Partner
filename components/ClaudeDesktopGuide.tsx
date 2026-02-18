/**
 * Claude Desktop Connection Guide Modal
 * 
 * Shows step-by-step setup instructions for connecting 
 * the CareSakhi MCP server to Claude Desktop.
 * Includes a "Copy Config" button that copies the 
 * claude_desktop_config.json content to clipboard.
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
    Platform,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    X,
    Copy,
    Check,
    Monitor,
    Download,
    FolderOpen,
    Settings,
    RefreshCw,
    Zap,
    ExternalLink,
    ChevronRight,
} from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { colors, spacing, shadows } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// The MCP config template — users will replace paths with their own
const CONFIG_TEMPLATE = `{
  "mcpServers": {
    "caresakhi": {
      "command": "node",
      "args": [
        "<PATH_TO>/caresakhi-mcp-server/dist/index.js"
      ],
      "env": {
        "SUPABASE_URL": "<YOUR_SUPABASE_URL>",
        "SUPABASE_SERVICE_ROLE_KEY": "<YOUR_SERVICE_ROLE_KEY>",
        "CARESAKHI_PARTNER_ID": "<YOUR_PARTNER_ID>"
      }
    }
  }
}`;

interface ClaudeDesktopGuideProps {
    visible: boolean;
    onClose: () => void;
    partnerId?: string;
    themeColors: {
        gradient: readonly [string, string, string];
        primary: string;
        primaryLight: string;
        primaryDark: string;
    };
    isHindi: boolean;
}

const STEPS_EN = [
    {
        icon: Download,
        title: 'Install Claude Desktop',
        desc: 'Download Claude Desktop from claude.ai/download and install it on your computer.',
    },
    {
        icon: FolderOpen,
        title: 'Clone the MCP Server',
        desc: 'Clone or copy the caresakhi-mcp-server folder from this project to your computer.',
    },
    {
        icon: Settings,
        title: 'Install Dependencies',
        desc: 'Open terminal in the caresakhi-mcp-server folder and run:\nnpm install && npm run build',
    },
    {
        icon: Copy,
        title: 'Copy Config File',
        desc: 'Tap the "Copy Config" button below and paste it into your Claude Desktop config file.',
    },
    {
        icon: FolderOpen,
        title: 'Open Config Location',
        desc: 'Windows: %AppData%\\Claude\\claude_desktop_config.json\nmacOS: ~/Library/Application Support/Claude/claude_desktop_config.json',
    },
    {
        icon: RefreshCw,
        title: 'Restart Claude Desktop',
        desc: 'Close and reopen Claude Desktop. You should see the CareSakhi tools in the MCP panel!',
    },
];

const STEPS_HI = [
    {
        icon: Download,
        title: 'Claude Desktop इंस्टॉल करें',
        desc: 'claude.ai/download से Claude Desktop डाउनलोड करें और अपने कंप्यूटर पर इंस्टॉल करें।',
    },
    {
        icon: FolderOpen,
        title: 'MCP Server कॉपी करें',
        desc: 'इस प्रोजेक्ट से caresakhi-mcp-server फोल्डर को अपने कंप्यूटर पर कॉपी करें।',
    },
    {
        icon: Settings,
        title: 'Dependencies इंस्टॉल करें',
        desc: 'caresakhi-mcp-server फोल्डर में टर्मिनल खोलें और चलाएं:\nnpm install && npm run build',
    },
    {
        icon: Copy,
        title: 'Config फ़ाइल कॉपी करें',
        desc: 'नीचे "Config कॉपी करें" बटन दबाएं और Claude Desktop की config फ़ाइल में पेस्ट करें।',
    },
    {
        icon: FolderOpen,
        title: 'Config फ़ाइल खोलें',
        desc: 'Windows: %AppData%\\Claude\\claude_desktop_config.json\nmacOS: ~/Library/Application Support/Claude/claude_desktop_config.json',
    },
    {
        icon: RefreshCw,
        title: 'Claude Desktop रीस्टार्ट करें',
        desc: 'Claude Desktop बंद करके दोबारा खोलें। आपको MCP पैनल में CareSakhi टूल्स दिखेंगे!',
    },
];

export default function ClaudeDesktopGuide({
    visible,
    onClose,
    partnerId,
    themeColors,
    isHindi,
}: ClaudeDesktopGuideProps) {
    const [copied, setCopied] = useState(false);
    const steps = isHindi ? STEPS_HI : STEPS_EN;

    const handleCopyConfig = async () => {
        // Inject the partner ID if available
        let config = CONFIG_TEMPLATE;
        if (partnerId) {
            config = config.replace('<YOUR_PARTNER_ID>', partnerId);
        }
        await Clipboard.setStringAsync(config);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <LinearGradient
                    colors={themeColors.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.header}
                >
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <X size={20} color="#FFF" />
                    </TouchableOpacity>
                    <View style={styles.headerContent}>
                        <View style={styles.headerIconRow}>
                            <Monitor size={28} color="#FFF" />
                            <Zap size={16} color="#FFD700" />
                        </View>
                        <Text style={styles.headerTitle}>
                            {isHindi ? 'Claude Desktop से कनेक्ट करें' : 'Connect to Claude Desktop'}
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            {isHindi
                                ? 'AI की पूरी शक्ति अपने डेस्कटॉप पर पाएं'
                                : 'Get the full power of AI on your desktop'}
                        </Text>
                    </View>
                </LinearGradient>

                {/* Content */}
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* What you get section */}
                    <View style={styles.featureCard}>
                        <Text style={[styles.featureTitle, { color: themeColors.primary }]}>
                            {isHindi ? '🚀 आपको क्या मिलेगा' : '🚀 What You Get'}
                        </Text>
                        <View style={styles.featureList}>
                            {[
                                isHindi ? '📦 ऑर्डर मैनेज करें' : '📦 Manage Orders',
                                isHindi ? '🔍 प्रोडक्ट खोजें' : '🔍 Search Products',
                                isHindi ? '📊 स्टॉक चेक करें' : '📊 Check Stock',
                                isHindi ? '🌿 इको बैलेंस देखें' : '🌿 View Eco Balance',
                                isHindi ? '👥 यूजर प्रोफाइल' : '👥 User Profiles',
                                isHindi ? '🔔 नोटिफिकेशन' : '🔔 Notifications',
                            ].map((feature, idx) => (
                                <View key={idx} style={styles.featureItem}>
                                    <ChevronRight size={14} color={themeColors.primary} />
                                    <Text style={styles.featureText}>{feature}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Steps */}
                    <Text style={styles.sectionTitle}>
                        {isHindi ? '📋 सेटअप स्टेप्स' : '📋 Setup Steps'}
                    </Text>

                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <View key={index} style={styles.stepCard}>
                                <View style={styles.stepNumber}>
                                    <LinearGradient
                                        colors={themeColors.gradient}
                                        style={styles.stepNumberGradient}
                                    >
                                        <Text style={styles.stepNumberText}>{index + 1}</Text>
                                    </LinearGradient>
                                </View>
                                <View style={styles.stepContent}>
                                    <View style={styles.stepTitleRow}>
                                        <Icon size={16} color={themeColors.primary} />
                                        <Text style={[styles.stepTitle, { color: themeColors.primaryDark }]}>
                                            {step.title}
                                        </Text>
                                    </View>
                                    <Text style={styles.stepDesc}>{step.desc}</Text>
                                </View>
                            </View>
                        );
                    })}

                    {/* Config Preview */}
                    <View style={styles.configSection}>
                        <Text style={styles.sectionTitle}>
                            {isHindi ? '📄 Config फ़ाइल' : '📄 Config File'}
                        </Text>
                        <View style={styles.configBlock}>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <Text style={styles.configText}>{CONFIG_TEMPLATE}</Text>
                            </ScrollView>
                        </View>

                        {partnerId && (
                            <View style={styles.partnerIdNote}>
                                <Zap size={14} color="#FFD700" />
                                <Text style={styles.partnerIdText}>
                                    {isHindi
                                        ? `आपकी Partner ID (${partnerId}) ऑटो-इंजेक्ट होगी!`
                                        : `Your Partner ID (${partnerId}) will be auto-injected!`}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Bottom spacing */}
                    <View style={{ height: 100 }} />
                </ScrollView>

                {/* Copy Config Button — Fixed at bottom */}
                <View style={styles.bottomBar}>
                    <TouchableOpacity
                        onPress={handleCopyConfig}
                        activeOpacity={0.8}
                        style={styles.copyButtonWrapper}
                    >
                        <LinearGradient
                            colors={themeColors.gradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.copyButton}
                        >
                            {copied ? (
                                <>
                                    <Check size={20} color="#FFF" />
                                    <Text style={styles.copyButtonText}>
                                        {isHindi ? 'कॉपी हो गया! ✅' : 'Copied! ✅'}
                                    </Text>
                                </>
                            ) : (
                                <>
                                    <Copy size={20} color="#FFF" />
                                    <Text style={styles.copyButtonText}>
                                        {isHindi ? 'Config कॉपी करें' : 'Copy Config to Clipboard'}
                                    </Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },

    // Header
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 24,
        paddingHorizontal: spacing.lg,
    },
    closeButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 56 : 36,
        right: spacing.md,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    headerContent: {
        alignItems: 'center',
        marginTop: 8,
    },
    headerIconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    headerTitle: {
        fontSize: 22,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: 'rgba(255,255,255,0.85)',
        marginTop: 4,
        textAlign: 'center',
    },

    // Content
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
    },

    // Feature Card
    featureCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: spacing.lg,
        marginBottom: spacing.lg,
        ...shadows.md,
    },
    featureTitle: {
        fontSize: 16,
        fontFamily: 'Inter-Bold',
        marginBottom: 12,
    },
    featureList: {
        gap: 8,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    featureText: {
        fontSize: 14,
        fontFamily: 'Inter-Medium',
        color: colors.text.primary,
    },

    // Steps
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
        marginBottom: spacing.md,
    },
    stepCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: spacing.md,
        marginBottom: spacing.sm,
        ...shadows.sm,
    },
    stepNumber: {
        marginRight: spacing.sm,
        marginTop: 2,
    },
    stepNumberGradient: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepNumberText: {
        fontSize: 13,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
    },
    stepContent: {
        flex: 1,
    },
    stepTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    stepTitle: {
        fontSize: 14,
        fontFamily: 'Inter-SemiBold',
    },
    stepDesc: {
        fontSize: 13,
        fontFamily: 'Inter-Regular',
        color: colors.neutral[600],
        lineHeight: 20,
    },

    // Config
    configSection: {
        marginTop: spacing.md,
    },
    configBlock: {
        backgroundColor: '#1E1E2E',
        borderRadius: 12,
        padding: spacing.md,
        marginBottom: spacing.sm,
    },
    configText: {
        fontSize: 11,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        color: '#A6E3A1',
        lineHeight: 18,
    },
    partnerIdNote: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FFF8E1',
        borderRadius: 10,
        padding: spacing.sm,
        borderWidth: 1,
        borderColor: '#FFD700',
    },
    partnerIdText: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: '#92400E',
        flex: 1,
    },

    // Bottom Bar
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: Platform.OS === 'ios' ? 34 : spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.neutral[100],
        ...shadows.md,
    },
    copyButtonWrapper: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    copyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 16,
        borderRadius: 16,
    },
    copyButtonText: {
        fontSize: 16,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },
});
