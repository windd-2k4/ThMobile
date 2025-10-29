import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { initDb } from '../src/db/db';
import { seedProducts } from '../src/db/product.repo';

export default function Layout() {
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await initDb();
        await seedProducts();
        setReady(true);
      } catch (e: any) {
        setErr(e?.message ?? 'Init DB error');
      }
    })();
  }, []);

  return (
    <SafeAreaProvider>
      {!ready ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          {err ? (
            <Text style={{ color: 'red', padding: 16 }}>Lỗi khởi tạo DB: {err}</Text>
          ) : (
            <ActivityIndicator />
          )}
        </View>
      ) : (
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Sản phẩm' }} />
          <Stack.Screen name="cart" options={{ title: 'Giỏ hàng' }} />
          <Stack.Screen name="invoice" options={{ title: 'Hoá đơn' }} />
        </Stack>
      )}
    </SafeAreaProvider>
  );
}
