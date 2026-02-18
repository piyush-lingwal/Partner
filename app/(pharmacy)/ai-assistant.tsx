import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Animated,
    Dimensions,
    ActivityIndicator,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    Send,
    Sparkles,
    Bot,
    User,
    Zap,
    Monitor,
    MessageSquarePlus,
} from 'lucide-react-native';
import { pharmacyColors, colors, spacing, shadows } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { sendMessage, getQuickActions, AIMessage } from '../../services/aiAssistantApi';
import ClaudeDesktopGuide from '../../components/ClaudeDesktopGuide';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Pharmacy-specific theme ────────────────────────────────────────────────
const THEME = {
    gradient: ['#7E22CE', '#A855F7', '#C084FC'] as const,
    bubbleUser: pharmacyColors.primary[600],
    bubbleUserLight: pharmacyColors.primary[50],
    bubbleAi: '#FFFFFF',
    accent: pharmacyColors.primary[500],
    accentLight: pharmacyColors.primary[50],
    chipBg: pharmacyColors.primary[50],
    chipBorder: pharmacyColors.primary[200],
    chipText: pharmacyColors.primary[700],
    inputBorder: pharmacyColors.primary[200],
    sendBtn: pharmacyColors.primary[600],
};

export default function AIAssistantScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { t, language } = useLanguage();
    const scrollRef = useRef<ScrollView>(null);
    const inputRef = useRef<TextInput>(null);

    const [messages, setMessages] = useState<AIMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showGuide, setShowGuide] = useState(false);

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const glowAnim = useRef(new Animated.Value(1)).current;
    const sparkleRotate = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Entry animation
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]).start();

        // Sparkle rotation loop
        Animated.loop(
            Animated.timing(sparkleRotate, { toValue: 1, duration: 3000, useNativeDriver: true })
        ).start();

        // Gentle logo glow pulse
        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, { toValue: 1.06, duration: 1500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
            ])
        ).start();

        // Add welcome message
        const welcomeMsg: AIMessage = {
            id: 'welcome',
            role: 'assistant',
            content: language === 'hi'
                ? `👋 नमस्ते${user?.name ? ` ${user.name}` : ''}!\n\nमैं **सखी AI** हूं, आपकी स्मार्ट असिस्टेंट! 🤖✨\n\nमैं आपकी मदद कर सकती हूं:\n• 📦 ऑर्डर देखना\n• 🌿 इको बैलेंस चेक करना\n• 🔍 प्रोडक्ट खोजना\n\nनीचे कोई विकल्प चुनें या बस टाइप करें! 💬`
                : `👋 Hello${user?.name ? ` ${user.name}` : ''}!\n\nI'm **Sakhi AI**, your smart assistant! 🤖✨\n\nI can help you with:\n• 📦 View your orders\n• 🌿 Check EcoCoin balance\n• 🔍 Search products\n\nPick a suggestion below or just type! 💬`,
            timestamp: new Date(),
        };
        setMessages([welcomeMsg]);
    }, []);

    const handleNewChat = useCallback(() => {
        const welcomeMsg: AIMessage = {
            id: 'welcome',
            role: 'assistant',
            content: language === 'hi'
                ? `👋 नमस्ते${user?.name ? ` ${user.name}` : ''}!\n\nनई चैट शुरू! मैं **सखी AI** हूं 🤖✨\n\nमैं आपकी मदद कर सकती हूं:\n• 📦 ऑर्डर देखना और लगाना\n• 🌿 इको बैलेंस चेक करना\n• 🔍 प्रोडक्ट खोजना\n\nबस टाइप करें! 💬`
                : `👋 Hello${user?.name ? ` ${user.name}` : ''}!\n\nNew chat started! I'm **Sakhi AI** 🤖✨\n\nI can help you with:\n• 📦 View & place orders\n• 🌿 Check EcoCoin balance\n• 🔍 Search products\n\nJust type! 💬`,
            timestamp: new Date(),
        };
        setMessages([welcomeMsg]);
        setInputText('');
    }, [language, user]);

    // Pulse animation for loading
    useEffect(() => {
        if (isLoading) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.1, duration: 500, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isLoading]);

    const handleSend = useCallback(async (text?: string) => {
        const msgText = (text || inputText).trim();
        if (!msgText || isLoading) return;

        const userMsg: AIMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: msgText,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setIsLoading(true);

        // Scroll to bottom
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

        try {
            const response = await sendMessage(
                user?.id || '',
                (user?.role as 'pharmacy' | 'distributor') || 'pharmacy',
                msgText,
                user?.name,
                language,
                messages,
            );

            const aiMsg: AIMessage = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response,
                timestamp: new Date(),
            };

            setMessages(prev => [...prev, aiMsg]);
        } catch (err) {
            const errorMsg: AIMessage = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: language === 'hi'
                    ? '❌ कुछ गलत हो गया। कृपया फिर से कोशिश करें।'
                    : '❌ Something went wrong. Please try again.',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
            setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
        }
    }, [inputText, isLoading, user, language]);

    const quickActions = getQuickActions('pharmacy', language === 'hi');

    const spinInterpolation = sparkleRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    // ─── Render Functions ──────────────────────────────────────────────────────

    const renderMessage = (msg: AIMessage, index: number) => {
        const isUser = msg.role === 'user';
        return (
            <Animated.View
                key={msg.id}
                style={[
                    styles.messageRow,
                    isUser ? styles.messageRowUser : styles.messageRowAi,
                    { opacity: fadeAnim },
                ]}
            >
                {!isUser && (
                    <View style={styles.avatarAi}>
                        <LinearGradient
                            colors={THEME.gradient}
                            style={styles.avatarGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Bot size={16} color="#FFF" />
                        </LinearGradient>
                    </View>
                )}
                <View
                    style={[
                        styles.messageBubble,
                        isUser ? styles.bubbleUser : styles.bubbleAi,
                    ]}
                >
                    <Text style={[styles.messageText, isUser && styles.messageTextUser]}>
                        {formatMarkdown(msg.content)}
                    </Text>
                    <Text style={[styles.messageTime, isUser && styles.messageTimeUser]}>
                        {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
                {isUser && (
                    <View style={styles.avatarUser}>
                        <User size={16} color={THEME.bubbleUser} />
                    </View>
                )}
            </Animated.View>
        );
    };

    const formatMarkdown = (text: string) => {
        // Simple bold formatting: **text** → text (rendered with style)
        return text.replace(/\*\*(.*?)\*\*/g, '$1');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* ── Compact Header ────────────────────────────────────── */}
            <LinearGradient
                colors={['#6B21A8', '#7E22CE', '#A855F7'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.headerBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <ArrowLeft size={20} color="#FFF" />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <View style={styles.headerTitleRow}>
                        <View style={styles.logoContainer}>
                            <Image
                                source={require('../../assets/images/Sakhi-AI.png')}
                                style={styles.sakhiLogo}
                                resizeMode="contain"
                            />
                        </View>
                        <Text style={styles.headerTitle}>AI</Text>
                    </View>
                    <Text style={styles.headerSubtitle}>
                        {language === 'hi' ? 'आपकी स्मार्ट असिस्टेंट' : 'Your Smart Assistant'}
                    </Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                        onPress={handleNewChat}
                        style={styles.headerBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <MessageSquarePlus size={18} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setShowGuide(true)}
                        style={styles.headerBtn}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Monitor size={18} color="#FFF" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Chat Area */}
            <KeyboardAvoidingView
                style={styles.chatContainer}
                behavior="padding"
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <ScrollView
                    ref={scrollRef}
                    style={styles.messagesScroll}
                    contentContainerStyle={styles.messagesContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                >
                    {messages.map(renderMessage)}

                    {/* Loading indicator */}
                    {isLoading && (
                        <View style={styles.loaderContainer}>
                            <Animated.Image
                                source={require('../../assets/images/CareSakhi-Loader.png')}
                                style={[
                                    styles.loaderImage,
                                    { transform: [{ scale: pulseAnim }] },
                                ]}
                                resizeMode="contain"
                            />
                            <Text style={styles.loaderText}>
                                {language === 'hi' ? 'सखी सोच रही है...' : 'Sakhi is thinking...'}
                            </Text>
                        </View>
                    )}
                </ScrollView>

                {/* Quick Action Chips */}
                {messages.length <= 1 && !isLoading && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.chipsScroll}
                        contentContainerStyle={styles.chipsContent}
                    >
                        {quickActions.map((action, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={styles.chip}
                                onPress={() => handleSend(action.message)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.chipText}>{action.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}

                {/* Input Bar */}
                <View style={styles.inputBar}>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            ref={inputRef}
                            style={styles.textInput}
                            placeholder={language === 'hi' ? 'अपना सवाल पूछें...' : 'Ask me anything...'}
                            placeholderTextColor={colors.neutral[400]}
                            value={inputText}
                            onChangeText={setInputText}
                            multiline
                            maxLength={500}
                            onSubmitEditing={() => handleSend()}
                            blurOnSubmit={false}
                        />
                        <TouchableOpacity
                            onPress={() => handleSend()}
                            disabled={!inputText.trim() || isLoading}
                            style={[
                                styles.sendButton,
                                (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
                            ]}
                            activeOpacity={0.7}
                        >
                            <LinearGradient
                                colors={inputText.trim() && !isLoading ? THEME.gradient : [colors.neutral[300], colors.neutral[300]] as any}
                                style={styles.sendGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Send size={18} color="#FFF" />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
            <ClaudeDesktopGuide
                visible={showGuide}
                onClose={() => setShowGuide(false)}
                partnerId={user?.partnerId}
                themeColors={{
                    gradient: THEME.gradient,
                    primary: pharmacyColors.primary[600],
                    primaryLight: pharmacyColors.primary[100],
                    primaryDark: pharmacyColors.primary[800],
                }}
                isHindi={language === 'hi'}
            />
        </SafeAreaView>
    );
}


// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F5FF',
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm + 4,
    },
    headerBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    logoContainer: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        ...shadows.sm,
    },
    sakhiLogo: {
        width: 28,
        height: 14,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        fontSize: 11,
        fontFamily: 'Inter-Regular',
        color: 'rgba(255,255,255,0.75)',
        marginTop: 1,
    },
    demoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: 'rgba(255,215,0,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,215,0,0.35)',
    },
    demoBadgeText: {
        fontSize: 9,
        fontFamily: 'Inter-Bold',
        color: '#FFD700',
        letterSpacing: 1,
    },

    // Chat
    chatContainer: {
        flex: 1,
    },
    messagesScroll: {
        flex: 1,
    },
    messagesContent: {
        padding: spacing.md,
        paddingBottom: spacing.xl,
    },

    // Messages
    messageRow: {
        flexDirection: 'row',
        marginBottom: spacing.md,
        alignItems: 'flex-end',
    },
    messageRowUser: {
        justifyContent: 'flex-end',
    },
    messageRowAi: {
        justifyContent: 'flex-start',
    },
    messageBubble: {
        maxWidth: SCREEN_WIDTH * 0.75,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm + 2,
        ...shadows.sm,
    },
    bubbleUser: {
        backgroundColor: THEME.bubbleUser,
        borderRadius: 20,
        borderBottomRightRadius: 6,
        marginRight: spacing.xs,
    },
    bubbleAi: {
        backgroundColor: THEME.bubbleAi,
        borderRadius: 20,
        borderBottomLeftRadius: 6,
        marginLeft: spacing.xs,
        borderWidth: 1,
        borderColor: colors.neutral[100],
    },
    messageText: {
        fontSize: 15,
        fontFamily: 'Inter-Regular',
        color: colors.text.primary,
        lineHeight: 22,
    },
    messageTextUser: {
        color: '#FFFFFF',
    },
    messageTime: {
        fontSize: 11,
        fontFamily: 'Inter-Regular',
        color: colors.neutral[400],
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    messageTimeUser: {
        color: 'rgba(255,255,255,0.7)',
    },
    loadingBubble: {
        paddingVertical: spacing.md,
    },

    // Avatars
    avatarAi: {
        width: 32,
        height: 32,
        borderRadius: 16,
        overflow: 'hidden',
    },
    avatarGradient: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarUser: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: pharmacyColors.primary[100],
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Loader
    loaderContainer: {
        alignItems: 'center',
        paddingVertical: 16,
        gap: 8,
    },
    loaderImage: {
        width: 60,
        height: 60,
    },
    loaderText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: pharmacyColors.primary[500],
        letterSpacing: 0.3,
    },

    // Quick action chips
    chipsScroll: {
        maxHeight: 50,
        borderTopWidth: 1,
        borderTopColor: colors.neutral[100],
        backgroundColor: '#FFFFFF',
    },
    chipsContent: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        gap: spacing.xs,
    },
    chip: {
        backgroundColor: THEME.chipBg,
        borderWidth: 1,
        borderColor: THEME.chipBorder,
        borderRadius: 20,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs + 2,
        marginRight: spacing.xs,
    },
    chipText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: THEME.chipText,
    },

    // Input
    inputBar: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: colors.neutral[100],
        ...shadows.sm,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        backgroundColor: colors.neutral[50],
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: THEME.inputBorder,
        paddingHorizontal: spacing.md,
        paddingVertical: Platform.OS === 'ios' ? spacing.xs : 0,
        gap: spacing.xs,
    },
    textInput: {
        flex: 1,
        fontSize: 15,
        fontFamily: 'Inter-Regular',
        color: colors.text.primary,
        maxHeight: 100,
        paddingVertical: Platform.OS === 'ios' ? spacing.xs : spacing.sm,
    },
    sendButton: {
        marginBottom: Platform.OS === 'ios' ? 0 : 4,
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    sendGradient: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
