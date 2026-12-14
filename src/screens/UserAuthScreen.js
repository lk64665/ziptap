import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAuth } from '../context/AuthContext';
import ScreenWrapper from '../components/ScreenWrapper';
import { COLORS } from '../components/theme';

export default function UserAuthScreen({ navigation }) {
  const { loginAsShopper } = useAuth();
  return <ScreenWrapper>
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16, backgroundColor: COLORS.surface }}>
      <Text style={{ fontSize: 26, fontWeight: '700', color: COLORS.text }}>ZipTap shopper demo</Text>
      <Text style={{ color: COLORS.muted }}>No account, password or real payment is required.</Text>
      <Button title="Start shopper demo" onPress={async () => { await loginAsShopper(); navigation.reset({ index: 0, routes: [{ name: 'MainApp' }] }); }} />
      <Button title="Go back" onPress={() => navigation.goBack()} />
    </View>
  </ScreenWrapper>;
}
