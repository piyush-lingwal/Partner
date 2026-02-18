/**
 * RedeemModal — EcoCoin cashout flow (slide-up bottom sheet).
 *
 * Lets the user redeem EcoCoins (1:1 with ₹) via UPI or bank transfer.
 * The modal enforces a `minimumRequired` threshold (default 100) before the
 * form is shown. Key validation rules:
 * - Amount must be between `minimumRequired` and `balance`.
 * - UPI: must contain '@'.
 * - Bank: account number ≥ 9 digits, IFSC exactly 11 chars.
 *
 * On successful submission the modal shows a success overlay with an
 * estimated 24-hour processing time. The full form resets on close so
 * re-opening is always a clean slate.
 *
 * Note: This is a client-side mock — no backend API is called yet.
 * The `handleSubmit` just flips to the success screen locally.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { X, Wallet, Building2, CheckCircle2 } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../theme';
import { Button } from './Button';

interface RedeemModalProps {
  visible: boolean;
  onClose: () => void;
  balance: number;
  minimumRequired?: number;
}

type PaymentMethod = 'upi' | 'bank';

export function RedeemModal({
  visible,
  onClose,
  balance,
  minimumRequired = 100,
}: RedeemModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const canRedeem = balance >= minimumRequired;
  const maxAmount = Math.floor(balance);

  const handleAmountChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    setAmount(numericValue);
  };

  const resetForm = () => {
    setAmount('');
    setUpiId('');
    setAccountHolderName('');
    setAccountNumber('');
    setIfscCode('');
    setBankName('');
    setPaymentMethod('upi');
    setShowSuccess(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const validateForm = (): boolean => {
    const amountValue = parseInt(amount);

    if (!amount || amountValue < minimumRequired) {
      Alert.alert('Invalid Amount', `Minimum ${minimumRequired} EcoCoins required to redeem.`);
      return false;
    }

    if (amountValue > maxAmount) {
      Alert.alert('Insufficient Balance', `You only have ${balance} EcoCoins available.`);
      return false;
    }

    if (paymentMethod === 'upi') {
      if (!upiId.trim()) {
        Alert.alert('Missing Information', 'Please enter your UPI ID.');
        return false;
      }
      if (!upiId.includes('@')) {
        Alert.alert('Invalid UPI ID', 'Please enter a valid UPI ID (e.g., username@upi).');
        return false;
      }
    } else {
      if (!accountHolderName.trim()) {
        Alert.alert('Missing Information', 'Please enter account holder name.');
        return false;
      }
      if (!accountNumber.trim() || accountNumber.length < 9) {
        Alert.alert('Invalid Account', 'Please enter a valid account number.');
        return false;
      }
      if (!ifscCode.trim() || ifscCode.length !== 11) {
        Alert.alert('Invalid IFSC', 'Please enter a valid 11-character IFSC code.');
        return false;
      }
      if (!bankName.trim()) {
        Alert.alert('Missing Information', 'Please enter bank name.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    setShowSuccess(true);
  };

  const handleSuccessClose = () => {
    handleClose();
  };

  if (showSuccess) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessClose}
      >
        <View style={styles.overlay}>
          <View style={styles.successContainer}>
            <View style={styles.successIconContainer}>
              <CheckCircle2 size={64} color={colors.success[500]} />
            </View>
            <Text style={styles.successTitle}>Redemption Initiated!</Text>
            <Text style={styles.successMessage}>
              Your request to redeem {amount} EcoCoins (₹{amount}) has been submitted successfully.
            </Text>
            <Text style={styles.successSubtext}>
              The amount will be credited to your{' '}
              {paymentMethod === 'upi' ? 'UPI ID' : 'bank account'} within 24 hours.
            </Text>
            <Button
              title="Done"
              onPress={handleSuccessClose}
              style={styles.successButton}
            />
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Redeem EcoCoins</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <X size={24} color={colors.neutral[700]} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.balanceSection}>
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceValue}>{balance} EcoCoins</Text>
              <Text style={styles.balanceEquivalent}>= ₹{balance}</Text>
            </View>

            {!canRedeem && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  Minimum {minimumRequired} EcoCoins required to redeem.
                </Text>
              </View>
            )}

            {canRedeem && (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Redeem Amount</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      placeholder={`Min. ${minimumRequired} - Max. ${maxAmount}`}
                      placeholderTextColor={colors.neutral[400]}
                      value={amount}
                      onChangeText={handleAmountChange}
                      keyboardType="number-pad"
                    />
                    <Text style={styles.inputSuffix}>EcoCoins</Text>
                  </View>
                  {amount && (
                    <Text style={styles.conversionText}>
                      You will receive: ₹{amount}
                    </Text>
                  )}
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Payment Method</Text>
                  <View style={styles.methodButtons}>
                    <TouchableOpacity
                      style={[
                        styles.methodButton,
                        paymentMethod === 'upi' && styles.methodButtonActive,
                      ]}
                      onPress={() => setPaymentMethod('upi')}
                    >
                      <Wallet
                        size={20}
                        color={
                          paymentMethod === 'upi'
                            ? colors.primary[500]
                            : colors.neutral[500]
                        }
                      />
                      <Text
                        style={[
                          styles.methodButtonText,
                          paymentMethod === 'upi' && styles.methodButtonTextActive,
                        ]}
                      >
                        UPI
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.methodButton,
                        paymentMethod === 'bank' && styles.methodButtonActive,
                      ]}
                      onPress={() => setPaymentMethod('bank')}
                    >
                      <Building2
                        size={20}
                        color={
                          paymentMethod === 'bank'
                            ? colors.primary[500]
                            : colors.neutral[500]
                        }
                      />
                      <Text
                        style={[
                          styles.methodButtonText,
                          paymentMethod === 'bank' && styles.methodButtonTextActive,
                        ]}
                      >
                        Bank Account
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {paymentMethod === 'upi' ? (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>UPI Details</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter UPI ID (e.g., username@upi)"
                      placeholderTextColor={colors.neutral[400]}
                      value={upiId}
                      onChangeText={setUpiId}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>
                ) : (
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Bank Details</Text>
                    <TextInput
                      style={[styles.input, styles.inputSpaced]}
                      placeholder="Account Holder Name"
                      placeholderTextColor={colors.neutral[400]}
                      value={accountHolderName}
                      onChangeText={setAccountHolderName}
                      autoCapitalize="words"
                    />
                    <TextInput
                      style={[styles.input, styles.inputSpaced]}
                      placeholder="Account Number"
                      placeholderTextColor={colors.neutral[400]}
                      value={accountNumber}
                      onChangeText={setAccountNumber}
                      keyboardType="number-pad"
                    />
                    <TextInput
                      style={[styles.input, styles.inputSpaced]}
                      placeholder="IFSC Code"
                      placeholderTextColor={colors.neutral[400]}
                      value={ifscCode}
                      onChangeText={text => setIfscCode(text.toUpperCase())}
                      autoCapitalize="characters"
                      maxLength={11}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Bank Name"
                      placeholderTextColor={colors.neutral[400]}
                      value={bankName}
                      onChangeText={setBankName}
                      autoCapitalize="words"
                    />
                  </View>
                )}

                <View style={styles.infoBox}>
                  <Text style={styles.infoText}>
                    Your redemption will be processed within 24 hours. You will receive a
                    confirmation once the amount is credited.
                  </Text>
                </View>
              </>
            )}
          </ScrollView>

          {canRedeem && (
            <View style={styles.footer}>
              <Button title="Redeem Now" onPress={handleSubmit} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.neutral[0],
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
    paddingBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  closeButton: {
    padding: 4,
  },
  balanceSection: {
    backgroundColor: colors.success[50],
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  balanceValue: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
    color: colors.success[700],
    marginTop: 4,
  },
  balanceEquivalent: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: colors.success[600],
    marginTop: 4,
  },
  warningBox: {
    backgroundColor: colors.warning[50],
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning[500],
  },
  warningText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.warning[800],
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: colors.neutral[50],
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
    color: colors.text.primary,
  },
  inputSpaced: {
    marginBottom: spacing.sm,
  },
  inputSuffix: {
    position: 'absolute',
    right: spacing.md,
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
  },
  conversionText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.success[600],
    marginTop: spacing.xs,
  },
  methodButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border.light,
    backgroundColor: colors.neutral[0],
  },
  methodButtonActive: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50],
  },
  methodButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral[600],
  },
  methodButtonTextActive: {
    color: colors.primary[600],
  },
  infoBox: {
    backgroundColor: colors.secondary[50],
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.secondary[700],
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  successContainer: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.xl,
    marginHorizontal: spacing.lg,
    padding: spacing.xxl,
    alignItems: 'center',
  },
  successIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.success[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  successTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  successSubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  successButton: {
    minWidth: 200,
  },
});
