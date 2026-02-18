/**
 * PrivacyPolicyScreen — Legal document with Hindi/English support.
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

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { language } = useLanguage();
  const hi = language === 'hi';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{hi ? 'गोपनीयता नीति' : 'Privacy Policy'}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.updateDate}>
            {hi ? 'अंतिम अपडेट: 12 जनवरी, 2026' : 'Last Updated: January 12, 2026'}
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'परिचय' : 'Introduction'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'CareSakhi में आपका स्वागत है। हम आपकी व्यक्तिगत जानकारी और गोपनीयता के अधिकार की रक्षा करने के लिए प्रतिबद्ध हैं। यह गोपनीयता नीति बताती है कि जब आप हमारे प्लेटफॉर्म का उपयोग करते हैं तो हम आपका डेटा कैसे एकत्र, उपयोग और सुरक्षित करते हैं।'
                : 'Welcome to CareSakhi. We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and safeguard your data when you use our platform.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'हम क्या जानकारी एकत्र करते हैं' : 'Information We Collect'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'जब आप अकाउंट बनाते हैं, ऑर्डर देते हैं, या हमसे संवाद करते हैं तो हम व्यक्तिगत जानकारी एकत्र करते हैं। इसमें शामिल हैं:'
                : 'We collect personal information that you provide to us when you register for an account, place orders, or communicate with us. This includes:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• नाम और संपर्क जानकारी' : '• Name and contact information'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• ईमेल पता और फोन नंबर' : '• Email address and phone number'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• डिलीवरी पता' : '• Delivery address'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• भुगतान जानकारी' : '• Payment information'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• ऑर्डर इतिहास और प्राथमिकताएं' : '• Order history and preferences'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'हम आपकी जानकारी का उपयोग कैसे करते हैं' : 'How We Use Your Information'}</Text>
            <Text style={styles.paragraph}>
              {hi ? 'हम आपकी व्यक्तिगत जानकारी का उपयोग इनके लिए करते हैं:' : 'We use your personal information to:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• आपके ऑर्डर प्रोसेस और पूरा करना' : '• Process and fulfill your orders'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• ऑर्डर और सेवाओं के बारे में संवाद करना' : '• Communicate with you about orders and services'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• प्लेटफॉर्म और अनुभव में सुधार करना' : '• Improve our platform and user experience'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• प्रचार सामग्री भेजना (आपकी सहमति से)' : '• Send promotional materials (with your consent)'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• सुरक्षा सुनिश्चित करना और धोखाधड़ी रोकना' : '• Ensure security and prevent fraud'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'डेटा सुरक्षा' : 'Data Security'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'हम आपकी व्यक्तिगत जानकारी की सुरक्षा के लिए उद्योग-मानक सुरक्षा उपाय लागू करते हैं। सभी संवेदनशील डेटा ट्रांसमिशन और स्टोरेज के दौरान एन्क्रिप्टेड होता है। हालांकि, इंटरनेट पर कोई भी ट्रांसमिशन 100% सुरक्षित नहीं है।'
                : 'We implement industry-standard security measures to protect your personal information. All sensitive data is encrypted during transmission and storage. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'डेटा साझाकरण' : 'Data Sharing'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'हम आपकी व्यक्तिगत जानकारी तीसरे पक्ष को बेचते या किराए पर नहीं देते। हम आपका डेटा इनके साथ साझा कर सकते हैं:'
                : 'We do not sell or rent your personal information to third parties. We may share your data with:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• संचालन में सहायता करने वाले सेवा प्रदाता' : '• Service providers who assist in operations'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• ऑर्डर पूर्ति के लिए डिलीवरी पार्टनर' : '• Delivery partners for order fulfillment'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• लेनदेन के लिए भुगतान प्रोसेसर' : '• Payment processors for transactions'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• कानूनी रूप से आवश्यक होने पर कानून प्रवर्तन' : '• Law enforcement when legally required'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'आपके अधिकार' : 'Your Rights'}</Text>
            <Text style={styles.paragraph}>
              {hi ? 'आपको निम्नलिखित अधिकार हैं:' : 'You have the right to:'}
            </Text>
            <Text style={styles.bulletPoint}>{hi ? '• अपने व्यक्तिगत डेटा तक पहुंच' : '• Access your personal data'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• गलत जानकारी सही करना' : '• Correct inaccurate information'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• अपने डेटा को हटाने का अनुरोध' : '• Request deletion of your data'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• मार्केटिंग संचार से ऑप्ट-आउट' : '• Opt-out of marketing communications'}</Text>
            <Text style={styles.bulletPoint}>{hi ? '• किसी भी समय सहमति वापस लेना' : '• Withdraw consent at any time'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'नीति में बदलाव' : 'Changes to This Policy'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'हम समय-समय पर इस गोपनीयता नीति को अपडेट कर सकते हैं। हम इस पेज पर नई नीति पोस्ट करके और "अंतिम अपडेट" तिथि अपडेट करके किसी भी महत्वपूर्ण बदलाव की सूचना देंगे।'
                : 'We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on this page and updating the "Last Updated" date.'}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{hi ? 'संपर्क करें' : 'Contact Us'}</Text>
            <Text style={styles.paragraph}>
              {hi
                ? 'इस गोपनीयता नीति या हमारी डेटा प्रथाओं के बारे में कोई प्रश्न हो तो कृपया हमसे संपर्क करें:'
                : 'If you have any questions about this Privacy Policy or our data practices, please contact us at:'}
            </Text>
            <Text style={styles.contactText}>Email: privacy@caresakhi.com</Text>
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
