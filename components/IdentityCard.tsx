/**
 * IdentityCard — Flippable partner ID card with front/back faces.
 *
 * Renders a credit-card-shaped card (aspect ratio ≈ 1.7:1) with:
 * - Front: Background image, avatar initial, partner name, partner ID
 * - Back:  Contact details (phone, email, GST) over the card background
 *
 * Tapping the card triggers a 180° Y-axis flip animation using two
 * overlapping Animated.Views with `backfaceVisibility: 'hidden'`.
 * The card dimensions scale to fit the device width minus horizontal padding.
 *
 * The same layout is replicated in `pdfGenerator.ts` for PDF export;
 * any design changes here must be mirrored there.
 */

import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    ImageBackground,
    Dimensions,
} from 'react-native';
import { User } from '../types/user.types';
import { shadows, borderRadius, typography, spacing } from '../theme';

interface IdentityCardProps {
    user: User | (Omit<User, 'ecoCoins'> & { ecoCoins?: number });
    variant: 'distributor' | 'pharmacy';
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - spacing.md * 2;
const CARD_HEIGHT = CARD_WIDTH / 1.7;

export const IdentityCard: React.FC<IdentityCardProps> = ({ user, variant }) => {
    const [isFlipped, setIsFlipped] = useState(false);
    const animatedValue = useRef(new Animated.Value(0)).current;

    const frontInterpolate = animatedValue.interpolate({
        inputRange: [0, 180],
        outputRange: ['0deg', '180deg'],
    });

    const backInterpolate = animatedValue.interpolate({
        inputRange: [0, 180],
        outputRange: ['180deg', '360deg'],
    });

    const flipCard = () => {
        if (isFlipped) {
            Animated.spring(animatedValue, {
                toValue: 0,
                friction: 8,
                tension: 10,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.spring(animatedValue, {
                toValue: 180,
                friction: 8,
                tension: 10,
                useNativeDriver: true,
            }).start();
        }
        setIsFlipped(!isFlipped);
    };

    const frontAnimatedStyle = {
        transform: [{ rotateY: frontInterpolate }],
    };

    const backAnimatedStyle = {
        transform: [{ rotateY: backInterpolate }],
    };

    // Asset selection based on variant
    const frontImage = variant === 'distributor'
        ? require('../assets/card_designs/distributor_front.png')
        : require('../assets/card_designs/pharmacy_front.png');

    const backImage = variant === 'distributor'
        ? require('../assets/card_designs/distributor_back.png')
        : require('../assets/card_designs/pharmacy_back.png');

    // Use real partner_id from user data
    const partnerId = user.partnerId || 'N/A';

    // Back side text color based on variant
    const backTextColor = variant === 'distributor' ? '#F053B6' : '#7d009d';

    return (
        <TouchableOpacity activeOpacity={0.9} onPress={flipCard} style={styles.container}>
            {/* ===== FRONT SIDE ===== */}
            <Animated.View style={[styles.cardContainer, styles.frontCard, frontAnimatedStyle]}>
                <ImageBackground
                    source={frontImage}
                    style={styles.imageBackground}
                    imageStyle={styles.imageStyle}
                    resizeMode="cover"
                >
                    <View style={styles.overlayContainer}>
                        {/* Avatar initial in the pre-printed circle */}
                        <View style={styles.avatarPosition}>
                            <Text style={styles.avatarText}>
                                {user.name.charAt(0).toUpperCase()}
                            </Text>
                        </View>

                        {/* Name — above the pre-printed "Distributor Partner" label */}
                        <Text style={styles.nameText} numberOfLines={1}>
                            {user.name}
                        </Text>

                        {/* ID value — right after "Partner ID:" label in background */}
                        <Text style={styles.idValueText} numberOfLines={1}>
                            {partnerId}
                        </Text>

                        {/* Region value — right after "Region:" label in background */}
                        <Text style={styles.regionValueText} numberOfLines={1}>
                            {user.city || 'Not Set'}
                        </Text>
                    </View>
                </ImageBackground>
            </Animated.View>

            {/* ===== BACK SIDE ===== */}
            <Animated.View style={[styles.cardContainer, styles.backCard, backAnimatedStyle]}>
                <ImageBackground
                    source={backImage}
                    style={styles.imageBackground}
                    imageStyle={styles.imageStyle}
                    resizeMode="cover"
                >
                    <View style={styles.overlayContainer}>
                        {/* Phone — right after pre-printed "+91" */}
                        <Text style={[styles.phoneValue, { color: backTextColor }]} numberOfLines={1}>
                            {user.phone || 'Not Set'}
                        </Text>

                        {/* Email — right after pre-printed email icon */}
                        <Text style={[styles.emailValue, { color: backTextColor }]} numberOfLines={1}>
                            {user.email}
                        </Text>

                        {/* Address — right after pre-printed location icon */}
                        <Text style={[styles.addressValue, { color: backTextColor }]} numberOfLines={2}>
                            {user.address || user.city || 'Address not set'}
                        </Text>
                    </View>
                </ImageBackground>
            </Animated.View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        height: CARD_HEIGHT,
        width: CARD_WIDTH,
        alignSelf: 'center',
        marginTop: spacing.sm,
        marginBottom: spacing.md,
    },
    cardContainer: {
        height: '100%',
        width: '100%',
        position: 'absolute',
        backfaceVisibility: 'hidden',
        borderRadius: borderRadius.lg,
        ...shadows.md,
    },
    frontCard: {
        zIndex: 2,
    },
    backCard: {
        zIndex: 1,
    },
    imageBackground: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    imageStyle: {
        borderRadius: borderRadius.lg,
    },
    overlayContainer: {
        flex: 1,
        position: 'relative',
    },

    // ========= FRONT — dynamic values only =========

    // Avatar initial centered in the pre-printed circle
    avatarPosition: {
        position: 'absolute',
        top: '22%',
        left: '5%',
        width: '26%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 36,
        fontFamily: typography.fontFamily.bold,
        color: '#D64BA0',
    },

    // Name — bold, white, 21px — above the "Distributor Partner" label
    nameText: {
        position: 'absolute',
        top: '22%',
        left: '34.8%',
        width: '40%',
        fontSize: 12,
        fontFamily: typography.fontFamily.bold,
        color: '#FFFFFF',
    },

    // ID value — right after "Partner ID:" label
    idValueText: {
        position: 'absolute',
        top: '38%',
        left: '48%',
        width: '22%',
        fontSize: 9,
        fontFamily: typography.fontFamily.semiBold,
        color: '#ffffff',
    },

    // Region value — right after "Region:" label
    regionValueText: {
        position: 'absolute',
        top: '50%',
        left: '44%',
        width: '30%',
        fontSize: 9,
        fontFamily: typography.fontFamily.semiBold,
        color: '#ffffff',
    },

    // ========= BACK — dynamic values only =========

    // Phone — after pre-printed "+91" text
    phoneValue: {
        position: 'absolute',
        top: '33.3%',
        left: '32%',
        width: '70%',
        fontSize: 9,
        fontFamily: typography.fontFamily.semiBold,
    },

    // Email — after pre-printed email icon
    emailValue: {
        position: 'absolute',
        top: '43%',
        left: '28%',
        width: '72%',
        fontSize: 9,
        fontFamily: typography.fontFamily.medium,
    },

    // Address — after pre-printed location icon
    addressValue: {
        position: 'absolute',
        top: '52%',
        left: '28%',
        width: '72%',
        fontSize: 9,
        fontFamily: typography.fontFamily.regular,
        lineHeight: 16,
    },
});


