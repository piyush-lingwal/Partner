/**
 * TermsAndConditionsScreen — Legal document with Hindi/English support.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { colors, spacing } from '../theme';
import { useLanguage } from '../context/LanguageContext';

export default function TermsAndConditionsScreen() {
  const router = useRouter();
  const { language } = useLanguage();
  const hi = language === 'hi';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{hi ? 'नियम और शर्तें' : 'Terms & Conditions'}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.updateDate}>
            {hi ? 'अंतिम अपडेट: 12 जनवरी, 2026' : 'Last Updated: January 12, 2026'}
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'शर्तों की स्वीकृति' : 'Agreement to Terms'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'CareSakhi को एक्सेस और उपयोग करके, आप इन नियमों और शर्तों से बंधे होने को स्वीकार करते हैं। यदि आप इन शर्तों से सहमत नहीं हैं, तो कृपया हमारे प्लेटफॉर्म का उपयोग न करें।'
                : 'By accessing and using CareSakhi, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our platform.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'अकाउंट पंजीकरण' : 'Account Registration'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'कुछ सुविधाओं तक पहुंचने के लिए, आपको अकाउंट बनाना होगा। आप सहमत हैं कि:'
                : 'To access certain features, you must register for an account. You agree to:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• सटीक और पूरी जानकारी प्रदान करें' : '• Provide accurate and complete information'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• अपने अकाउंट क्रेडेंशियल्स की सुरक्षा बनाए रखें' : '• Maintain the security of your account credentials'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• अनधिकृत पहुंच की तुरंत सूचना दें' : '• Notify us immediately of unauthorized access'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• अपने अकाउंट की सभी गतिविधियों के लिए जिम्मेदार हों' : '• Be responsible for all activities under your account'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'प्लेटफॉर्म उपयोग' : 'Platform Usage'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'आप CareSakhi का उपयोग केवल वैध उद्देश्यों के लिए और इन शर्तों के अनुसार करने के लिए सहमत हैं। आपको निम्नलिखित नहीं करना चाहिए:'
                : 'You agree to use CareSakhi only for lawful purposes and in accordance with these terms. You must not:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• किसी भी लागू कानून या नियम का उल्लंघन' : '• Violate any applicable laws or regulations'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• दूसरों के अधिकारों का उल्लंघन' : '• Infringe upon the rights of others'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• हानिकारक या दुर्भावनापूर्ण कोड प्रसारित करना' : '• Transmit harmful or malicious code'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• अनधिकृत पहुंच का प्रयास' : '• Attempt to gain unauthorized access'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• प्लेटफॉर्म संचालन में हस्तक्षेप' : '• Interfere with platform operations'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'ऑर्डर और भुगतान' : 'Orders and Payments'}</Text>
            <Text style={styles.paragraph}>
              {hi ? 'CareSakhi के माध्यम से ऑर्डर देते समय:' : 'When placing an order through CareSakhi:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• सभी ऑर्डर स्वीकृति और उपलब्धता के अधीन हैं' : '• All orders are subject to acceptance and availability'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• कीमतें बिना सूचना के बदल सकती हैं' : '• Prices are subject to change without notice'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• ऑर्डर प्रोसेसिंग से पहले पूरा भुगतान करना होगा' : '• Payment must be made in full before order processing'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• सटीक डिलीवरी जानकारी देना आपकी जिम्मेदारी है' : '• You are responsible for providing accurate delivery information'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'डिलीवरी और रिटर्न' : 'Delivery and Returns'}</Text>
            <Text style={styles.paragraph}>
              {hi ? 'हम समय पर ऑर्डर डिलीवर करने का प्रयास करते हैं। हालांकि:' : 'We strive to deliver orders promptly. However:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• डिलीवरी समय अनुमानित है, गारंटीड नहीं' : '• Delivery times are estimates and not guaranteed'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• डिलीवरी पर नुकसान का जोखिम आप पर जाता है' : '• Risk of loss passes to you upon delivery'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• दोषपूर्ण उत्पादों के लिए 7 दिनों के भीतर रिटर्न स्वीकार किए जाते हैं' : '• Returns are accepted within 7 days for defective products'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• रिफंड हमारी रिटर्न पॉलिसी के अनुसार प्रोसेस किए जाएंगे' : '• Refunds will be processed according to our return policy'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'दायित्व की सीमा' : 'Limitation of Liability'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'कानून द्वारा अनुमत अधिकतम सीमा तक, CareSakhi प्लेटफॉर्म के आपके उपयोग से उत्पन्न किसी भी अप्रत्यक्ष, आकस्मिक, विशेष या परिणामी क्षति के लिए उत्तरदायी नहीं होगा।'
                : 'To the fullest extent permitted by law, CareSakhi shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the platform.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'शासी कानून' : 'Governing Law'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'ये शर्तें भारत के कानूनों द्वारा शासित हैं। कोई भी विवाद नई दिल्ली, भारत में स्थित अदालतों में हल किया जाएगा।'
                : 'These terms are governed by the laws of India. Any disputes shall be resolved in the courts located in New Delhi, India.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'शर्तों में बदलाव' : 'Changes to Terms'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'हम किसी भी समय इन शर्तों को संशोधित कर सकते हैं। बदलावों के बाद प्लेटफॉर्म का निरंतर उपयोग नई शर्तों की स्वीकृति माना जाएगा।'
                : 'We may modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'संपर्क जानकारी' : 'Contact Information'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'इन नियमों और शर्तों के बारे में प्रश्नों के लिए, कृपया हमसे संपर्क करें:'
                : 'For questions about these Terms and Conditions, please contact us:'}
            </Text>
            <Text style={styles.contactText}>Email: legal@caresakhi.com</Text>
            <Text style={styles.contactText}>{hi ? 'फोन' : 'Phone'}: +91 1800-123-4567</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border.light,
  },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontFamily: 'Inter-SemiBold', color: colors.text.primary },
  placeholder: { width: 40 },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xl * 2 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  updateDate: { fontSize: 12, fontFamily: 'Inter-Regular', color: colors.text.tertiary, marginBottom: spacing.xl },
  section: { marginBottom: spacing.xl },
  sectionTitle: { fontSize: 18, fontFamily: 'Inter-Bold', color: colors.text.primary, marginBottom: spacing.sm },
  paragraph: { fontSize: 14, fontFamily: 'Inter-Regular', color: colors.text.secondary, lineHeight: 22, marginBottom: spacing.sm },
  bulletPoint: { fontSize: 14, fontFamily: 'Inter-Regular', color: colors.text.secondary, lineHeight: 22, marginLeft: spacing.md, marginBottom: spacing.xs },
  contactText: { fontSize: 14, fontFamily: 'Inter-Medium', color: colors.primary[500], lineHeight: 22 },
});
