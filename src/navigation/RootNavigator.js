// src/navigation/RootNavigator.js  –  ZipTap
import React from 'react';
import { ActivityIndicator, View, TouchableOpacity } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme }     from '@react-navigation/native';
import { createStackNavigator }    from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme }  from '../components/theme';

import SplashScreen      from '../screens/SplashScreen';
import UserAuthScreen    from '../screens/UserAuthScreen';
import SignupScreen      from '../screens/SignupScreen';
import OTPScreen         from '../screens/OTPScreen';
import AdminAuthScreen   from '../screens/AdminAuthScreen';
import AdminPanelScreen  from '../screens/AdminPanelScreen';

import HomeScreen     from '../screens/HomeScreen';
import ScanScreen     from '../screens/ScanScreen';
import CartScreen     from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import HistoryScreen  from '../screens/HistoryScreen';
import WalletScreen   from '../screens/WalletScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();
const NONE  = { headerShown: false };

const TAB_ICONS = {
  Home:'home-outline', Scan:'scan-outline', Cart:'cart-outline',
  Checkout:'gift-outline', History:'document-text-outline', Wallet:'wallet-outline',
};

function MainTabs() {
  const {colors:COLORS}=useTheme();
  const { itemCount } = useCart();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor:  COLORS.border,
          height: 62, paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 9 },
        tabBarIcon: ({ color }) => (
          <Ionicons name={TAB_ICONS[route.name] || 'ellipse-outline'} size={20} color={color}/>
        ),
        tabBarBadge: route.name === 'Cart' && itemCount > 0 ? itemCount : undefined,
        tabBarBadgeStyle: { backgroundColor:COLORS.primary, fontSize:9, minWidth:16, height:16 },
      })}
    >
      <Tab.Screen name="Home"     component={HomeScreen} />
      <Tab.Screen name="Scan"     component={ScanScreen} />
      <Tab.Screen name="Cart"     component={CartScreen} />
      <Tab.Screen name="Checkout" component={CheckoutScreen} />
      <Tab.Screen name="History"  component={HistoryScreen} />
      <Tab.Screen name="Wallet"   component={WalletScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { loading, isGuest, user } = useAuth();
  const {colors:COLORS,mode,toggle}=useTheme();
  const base=mode==='dark'?DarkTheme:DefaultTheme;
  if (loading) {
    return (
      <View style={{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:COLORS.bg }}>
        <ActivityIndicator size="large" color={COLORS.primary}/>
      </View>
    );
  }
  return (
    <NavigationContainer theme={{...base,colors:{...base.colors,background:COLORS.bg,card:COLORS.surface,text:COLORS.text,border:COLORS.border,primary:COLORS.primary}}}>
      <Stack.Navigator screenOptions={{...NONE,headerShown:true,headerTitle:'ZipTap',headerShadowVisible:false,headerRight:()=> <TouchableOpacity accessibilityRole="button" accessibilityLabel="Toggle light or dark mode" onPress={toggle} style={{padding:16}}><Ionicons name={mode==='dark'?'sunny-outline':'moon-outline'} size={22} color={COLORS.text}/></TouchableOpacity>}} >
        {isGuest || user ? (
          <Stack.Screen name="MainApp" component={MainTabs} />
        ) : (
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="UserAuth" component={UserAuthScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
