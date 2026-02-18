import { Tabs } from 'expo-router';
import { Home, MessageCircle, ShoppingBag, ClipboardList, User } from 'lucide-react-native';
import { distributorColors } from '../../theme/colors';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Distributor Layout
 *
 * Tab navigation for the distributor section.
 * Tabs: Home, Chat, Products, My Orders, Profile.
 *
 * Hidden routes (accessed programmatically):
 * - orders, stock, cart, rewards, network, notifications, order/[id], pay-later, chat/[id]
 *
 * @component
 */
export default function DistributorTabLayout() {
  const { t } = useLanguage();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Active / inactive tab colors match the app's pink branding palette
        tabBarActiveTintColor: distributorColors.primary[600],
        tabBarInactiveTintColor: distributorColors.primary[200],
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: distributorColors.primary[100],
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 8,
          height: 64,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Inter-Medium',
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs', 'home'),
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t('tabs', 'chat'),
          tabBarIcon: ({ color, size }) => <MessageCircle size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: t('tabs', 'products'),
          tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="my-orders"
        options={{
          title: t('tabs', 'myOrders'),
          tabBarIcon: ({ color, size }) => <ClipboardList size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs', 'profile'),
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
      {/* ── Hidden routes: accessed programmatically, not via tab bar ── */}
      <Tabs.Screen
        name="ai-assistant"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="orders"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="stock"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="cart"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="rewards"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="network"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="notifications"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="order/[id]"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="pay-later"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="chat/[id]"
        options={{ href: null }}
      />
    </Tabs>
  );
}
