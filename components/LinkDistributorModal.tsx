/**
 * LinkDistributorModal — Two-step wizard for linking a pharmacy to a distributor.
 *
 * Step 1 ("input"):  Pharmacy enters an 8-character referral code.
 *   → `validateDistributorId` resolves the code to a `DistributorInfo` preview.
 *
 * Step 2 ("confirm"): Shows the resolved distributor details (name, location,
 *   phone, email) and lets the pharmacy confirm with "Confirm & Link".
 *   → `linkToDistributor` creates the relationship row and triggers referral
 *     reward logic on the backend.
 *
 * The input is forced to uppercase and capped at 8 chars. On close the
 * entire form resets so re-opening starts fresh.
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ActivityIndicator,
    TextInput,
} from 'react-native';
import { X, UserCheck, AlertCircle, CheckCircle2 } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../theme';
import { Button } from './Button';
import { validateDistributorId, linkToDistributor, DistributorInfo } from '../services/relationshipApi';

interface LinkDistributorModalProps {
    visible: boolean;
    onClose: () => void;
    pharmacyId: string;
    onSuccess: () => void;
}

export function LinkDistributorModal({
    visible,
    onClose,
    pharmacyId,
    onSuccess,
}: LinkDistributorModalProps) {
    const [partnerId, setPartnerId] = useState('');
    const [loading, setLoading] = useState(false);
    const [validating, setValidating] = useState(false);
    const [distributor, setDistributor] = useState<DistributorInfo | null>(null);
    const [error, setError] = useState('');
    const [step, setStep] = useState<'input' | 'confirm'>('input');

    const handleValidate = async () => {
        if (!partnerId.trim()) {
            setError('Please enter a Referral Code');
            return;
        }

        if (partnerId.trim().length !== 8) {
            setError('Referral Code must be exactly 8 characters');
            return;
        }

        setValidating(true);
        setError('');

        try {
            console.log('=== DISTRIBUTOR SEARCH DEBUG ===');
            console.log('Input Referral Code:', partnerId.trim().toUpperCase());
            console.log('Input length:', partnerId.trim().length);

            const result = await validateDistributorId(partnerId.trim().toUpperCase());

            console.log('Search result:', result);
            console.log('Result is truthy?', !!result);
            console.log('================================');

            if (result) {
                setDistributor(result);
                setStep('confirm');
            } else {
                setError('Distributor not found. Please check the Referral Code');
            }
        } catch (err: any) {
            console.error('SEARCH ERROR:', err);
            setError(err.message || 'Failed to validate Referral Code');
        } finally {
            setValidating(false);
        }
    };

    const handleLink = async () => {
        if (!distributor) return;

        setLoading(true);
        setError('');

        try {
            await linkToDistributor(pharmacyId, partnerId.trim().toUpperCase());
            onSuccess();
            handleClose();
        } catch (err: any) {
            setError(err.message || 'Failed to link distributor');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setPartnerId('');
        setDistributor(null);
        setError('');
        setStep('input');
        onClose();
    };

    const handleBack = () => {
        setDistributor(null);
        setError('');
        setStep('input');
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {step === 'input' ? 'Link to Distributor' : 'Confirm Distributor'}
                        </Text>
                        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                            <X size={24} color={colors.neutral[600]} />
                        </TouchableOpacity>
                    </View>

                    {step === 'input' ? (
                        <>
                            <Text style={styles.description}>
                                Enter the distributor's Referral Code to link your pharmacy
                            </Text>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Distributor Referral Code</Text>
                                <TextInput
                                    style={styles.input}
                                    value={partnerId}
                                    onChangeText={(text) => {
                                        setPartnerId(text.toUpperCase());
                                        setError('');
                                    }}
                                    placeholder="A1B2C3D4"
                                    placeholderTextColor={colors.neutral[400]}
                                    autoCapitalize="characters"
                                    maxLength={8}
                                />
                                <Text style={styles.hint}>
                                    Referral Code is 8 alphanumeric characters
                                </Text>
                            </View>

                            {error && (
                                <View style={styles.errorContainer}>
                                    <AlertCircle size={16} color={colors.error[500]} />
                                    <Text style={styles.errorText}>{error}</Text>
                                </View>
                            )}

                            <Button
                                title={validating ? 'Validating...' : 'Validate Referral Code'}
                                onPress={handleValidate}
                                fullWidth
                                loading={validating}
                                disabled={partnerId.length !== 8}
                            />
                        </>
                    ) : (
                        <>
                            <View style={styles.distributorCard}>
                                <View style={styles.distributorIcon}>
                                    <UserCheck size={32} color={colors.primary[500]} />
                                </View>
                                <View style={styles.distributorInfo}>
                                    <Text style={styles.distributorName}>{distributor?.name}</Text>
                                    <Text style={styles.distributorId}>{distributor?.partnerId}</Text>
                                    {distributor?.phone && (
                                        <Text style={styles.distributorDetail}>📞 +91 {distributor.phone}</Text>
                                    )}
                                    {distributor?.email && (
                                        <Text style={styles.distributorDetail}>📧 {distributor.email}</Text>
                                    )}
                                    {distributor?.city && distributor?.state && (
                                        <Text style={styles.distributorDetail}>
                                            📍 {distributor.city}, {distributor.state}
                                        </Text>
                                    )}
                                </View>
                            </View>

                            <View style={styles.confirmNote}>
                                <CheckCircle2 size={16} color={colors.success[600]} />
                                <Text style={styles.confirmText}>
                                    Your orders will be routed to this distributor
                                </Text>
                            </View>

                            {error && (
                                <View style={styles.errorContainer}>
                                    <AlertCircle size={16} color={colors.error[500]} />
                                    <Text style={styles.errorText}>{error}</Text>
                                </View>
                            )}

                            <View style={styles.buttonRow}>
                                <TouchableOpacity
                                    onPress={handleBack}
                                    style={styles.backButton}
                                    disabled={loading}
                                >
                                    <Text style={styles.backButtonText}>Back</Text>
                                </TouchableOpacity>
                                <View style={styles.confirmButtonContainer}>
                                    <Button
                                        title={loading ? 'Linking...' : 'Confirm & Link'}
                                        onPress={handleLink}
                                        loading={loading}
                                    />
                                </View>
                            </View>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg,
    },
    modal: {
        backgroundColor: colors.neutral[0],
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        width: '100%',
        maxWidth: 400,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    title: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
    },
    closeButton: {
        padding: spacing.xs,
    },
    description: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
        marginBottom: spacing.lg,
    },
    inputContainer: {
        marginBottom: spacing.lg,
    },
    label: {
        fontSize: 14,
        fontFamily: 'Inter-Medium',
        color: colors.text.primary,
        marginBottom: spacing.xs,
    },
    input: {
        backgroundColor: colors.neutral[50],
        borderWidth: 1,
        borderColor: colors.neutral[300],
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
        letterSpacing: 1,
    },
    hint: {
        fontSize: 12,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        marginTop: spacing.xs,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.error[50],
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
    },
    errorText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: colors.error[600],
        flex: 1,
    },
    distributorCard: {
        flexDirection: 'row',
        backgroundColor: colors.primary[50],
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
        borderWidth: 2,
        borderColor: colors.primary[200],
    },
    distributorIcon: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.neutral[0],
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    distributorInfo: {
        flex: 1,
    },
    distributorName: {
        fontSize: 16,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
        marginBottom: 2,
    },
    distributorId: {
        fontSize: 14,
        fontFamily: 'Inter-SemiBold',
        color: colors.primary[600],
        letterSpacing: 1,
        marginBottom: spacing.xs,
    },
    distributorDetail: {
        fontSize: 12,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
        marginTop: 2,
    },
    confirmNote: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.success[50],
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
    },
    confirmText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: colors.success[700],
        flex: 1,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    backButton: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.neutral[300],
        justifyContent: 'center',
    },
    backButtonText: {
        fontSize: 15,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.secondary,
    },
    confirmButtonContainer: {
        flex: 1,
    },
});
