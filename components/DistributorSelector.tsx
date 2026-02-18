/**
 * DistributorSelector — Bottom-sheet modal for choosing a distributor.
 *
 * When opened, fetches the list of verified distributors via `userApi.getDistributors()`
 * and sorts them so the currently linked distributor appears first. The sheet
 * animates in with a parallel slide-up + fade, and reverses on close.
 *
 * Selection is instant: tapping a row calls `onSelect` then auto-closes.
 * The selected row is highlighted with primary-accent border and a check icon.
 * Used on the order creation flow to let pharmacies pick/change their supplier.
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Animated,
    Dimensions,
    Platform,
} from 'react-native';
import { X, Check, MapPin, Phone, Building2 } from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../theme';
import { Button } from './Button';
import { Card } from './Card';
import { User } from '../services/types';
import { userApi } from '../services/api';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DistributorSelectorProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (distributor: User) => void;
    linkedDistributorId?: string;
    selectedDistributorId?: string;
}

export default function DistributorSelector({
    visible,
    onClose,
    onSelect,
    linkedDistributorId,
    selectedDistributorId,
}: DistributorSelectorProps) {
    const [distributors, setDistributors] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            fetchDistributors();
            // Start Animation
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            // Reset for next open if needed
            slideAnim.setValue(SCREEN_HEIGHT);
            fadeAnim.setValue(0);
        }
    }, [visible]);

    const fetchDistributors = async () => {
        setLoading(true);
        try {
            const data = await userApi.getDistributors();
            // Sort: linked distributor first, then by name
            const sorted = data.sort((a, b) => {
                if (a.id === linkedDistributorId) return -1;
                if (b.id === linkedDistributorId) return 1;
                return a.name.localeCompare(b.name);
            });
            setDistributors(sorted);
        } catch (error) {
            console.error('Error fetching distributors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => {
            onClose();
        });
    };

    const handleSelect = (distributor: User) => {
        onSelect(distributor);
        handleClose();
    };

    const renderDistributor = ({ item }: { item: User }) => {
        const isLinked = item.id === linkedDistributorId;
        const isSelected = item.id === selectedDistributorId;

        return (
            <TouchableOpacity
                style={[
                    styles.distributorCard,
                    isSelected && styles.distributorCardSelected,
                ]}
                onPress={() => handleSelect(item)}
            >
                <View style={styles.distributorHeader}>
                    <View style={styles.distributorInfo}>
                        <View style={styles.distributorNameRow}>
                            <Text style={styles.distributorName}>{item.name}</Text>
                            {isLinked && (
                                <View style={styles.linkedBadge}>
                                    <Text style={styles.linkedBadgeText}>Linked</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.distributorPartner}>
                            Partner ID: {item.partnerId}
                        </Text>
                    </View>
                    {isSelected && (
                        <View style={styles.checkIcon}>
                            <Check size={20} color={colors.primary[500]} />
                        </View>
                    )}
                </View>

                {(item.city || item.state) && (
                    <View style={styles.distributorDetail}>
                        <MapPin size={14} color={colors.text.tertiary} />
                        <Text style={styles.distributorDetailText}>
                            {[item.city, item.state].filter(Boolean).join(', ')}
                        </Text>
                    </View>
                )}

                {item.phone && (
                    <View style={styles.distributorDetail}>
                        <Phone size={14} color={colors.text.tertiary} />
                        <Text style={styles.distributorDetailText}>{item.phone}</Text>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
        >
            <View style={styles.modalOverlayWrapper}>
                <Animated.View
                    style={[
                        styles.backdrop,
                        { opacity: fadeAnim }
                    ]}
                >
                    <TouchableOpacity style={StyleSheet.absoluteFill} onPress={handleClose} />
                </Animated.View>

                <Animated.View
                    style={[
                        styles.modalContent,
                        { transform: [{ translateY: slideAnim }] }
                    ]}
                >
                    <View style={styles.header}>
                        <View style={styles.headerTitleRow}>
                            <Building2 size={24} color={colors.primary[500]} />
                            <Text style={styles.title}>Select Distributor</Text>
                        </View>
                        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                            <X size={24} color={colors.text.secondary} />
                        </TouchableOpacity>
                    </View>

                    {linkedDistributorId && (
                        <View style={styles.infoCard}>
                            <Text style={styles.infoText}>
                                💡 Your linked distributor appears first
                            </Text>
                        </View>
                    )}

                    <View style={styles.listContainer}>
                        {loading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color={colors.primary[500]} />
                                <Text style={styles.loadingText}>Loading distributors...</Text>
                            </View>
                        ) : distributors.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>
                                    No verified distributors available
                                </Text>
                                <Text style={styles.emptySubtext}>
                                    Please contact support
                                </Text>
                            </View>
                        ) : (
                            <FlatList
                                data={distributors}
                                renderItem={renderDistributor}
                                keyExtractor={(item) => item.id}
                                contentContainerStyle={styles.listContent}
                                showsVerticalScrollIndicator={false}
                            />
                        )}
                    </View>

                    {!loading && distributors.length > 0 && !selectedDistributorId && (
                        <View style={styles.footer}>
                            <Button
                                title="Cancel"
                                onPress={handleClose}
                                variant="outline"
                                fullWidth
                            />
                        </View>
                    )}
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlayWrapper: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: colors.neutral[0],
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        maxHeight: '80%',
        minHeight: '50%',
        paddingTop: spacing.lg,
        paddingBottom: spacing.xl, // Add padding at bottom
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border.light,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    title: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
    },
    closeButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoCard: {
        marginHorizontal: spacing.lg,
        marginTop: spacing.md,
        padding: spacing.sm,
        backgroundColor: colors.primary[50],
        borderRadius: borderRadius.md,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary[500],
    },
    infoText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: colors.primary[700],
    },
    listContainer: {
        flex: 1, // Keep flex 1 to allow scrolling within max height
    },
    listContent: {
        padding: spacing.lg,
        paddingTop: spacing.md,
    },
    distributorCard: {
        backgroundColor: colors.neutral[0],
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.border.light,
        ...shadows.sm,
    },
    distributorCardSelected: {
        borderColor: colors.primary[500],
        borderWidth: 2,
        backgroundColor: colors.primary[50],
    },
    distributorHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.xs,
    },
    distributorInfo: {
        flex: 1,
    },
    distributorNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: 4,
    },
    distributorName: {
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
    },
    linkedBadge: {
        backgroundColor: colors.success[100],
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
    },
    linkedBadgeText: {
        fontSize: 10,
        fontFamily: 'Inter-Bold',
        color: colors.success[700],
        textTransform: 'uppercase',
    },
    distributorPartner: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: colors.text.tertiary,
    },
    checkIcon: {
        width: 32,
        height: 32,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primary[100],
        alignItems: 'center',
        justifyContent: 'center',
    },
    distributorDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 6,
    },
    distributorDetailText: {
        fontSize: 12,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.xxl,
    },
    loadingText: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
        marginTop: spacing.md,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.xxl,
    },
    emptyText: {
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
        marginBottom: spacing.xs,
    },
    emptySubtext: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
    },
    footer: {
        padding: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
    },
});
