import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAuth } from '../context/AuthContext';
import ScreenWrapper from '../components/ScreenWrapper';
import { COLORS } from '../components/theme';

export default function AdminAuthScreen({ navigation }) {
  const { loginAsAdmin } = useAuth();
  return <ScreenWrapper>
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16, backgroundColor: COLORS.surface }}>
      <Text style={{ fontSize: 26, fontWeight: '700', color: COLORS.text }}>Staff demo</Text>
      <Text style={{ color: COLORS.muted }}>View demo receipts saved on this device. This is not a verified store account.</Text>
      <Button title="Open staff demo" onPress={async () => { await loginAsAdmin(); navigation.replace('AdminPanel'); }} />
      <Button title="Go back" onPress={() => navigation.goBack()} />
    </View>
  </ScreenWrapper>;
}
