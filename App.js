// App.js – ZipTap root
import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';
import {ThemeProvider,useTheme} from './src/components/theme';
import RootNavigator from './src/navigation/RootNavigator';

function AppContent() {
  const {mode}=useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* SafeAreaProvider pure app ko context deta hai */}
      <SafeAreaProvider>
        <AuthProvider>
          <CartProvider>
            {/* Status bar ko translucent rakho taaki hum padding control kar sakein */}
            <StatusBar style={mode === "dark" ? "light" : "dark"} translucent={true} />
            <RootNavigator />
          </CartProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
export default function App(){return <ThemeProvider><AppContent/></ThemeProvider>}
