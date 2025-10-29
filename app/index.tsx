// app/index.tsx
import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { listProducts } from '../src/db/product.repo';
import { getCart } from '../src/db/cart.repo';
import type { Product } from '../src/models/types';

export default function IndexScreen() {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<Product[]>([]);
  const [cartQtyByPid, setCartQtyByPid] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const data = await listProducts();
      setProducts(data);

      const cart = await getCart();
      const map: Record<string, number> = {};
      cart.forEach((c: any) => (map[c.product_id] = c.qty));
      setCartQtyByPid(map);

      setError(null);
    } catch (e: any) {
      setError(e?.message ?? 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 40 }} />;
  }

  const renderItem = ({ item }: { item: Product }) => {
    const inCartQty = cartQtyByPid[item.product_id] ?? 0;
    const canAdd = inCartQty < item.stock;
    return (
      <View style={{ padding: 12, borderBottomWidth: 1, borderColor: '#eee' }}>
        <Text style={{ fontSize: 16, fontWeight: '600' }}>{item.name}</Text>
        <Text>Giá: {item.price.toLocaleString()} đ</Text>
        <Text>Tồn: {item.stock}</Text>
        <Text>Trong giỏ: {inCartQty}</Text>
        <Text>{canAdd ? '✅ Còn hàng' : '❌ Hết hàng'}</Text>
      </View>
    );
  };

  const FOOTER_HEIGHT = 56;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
      {error && <Text style={{ color: 'red', padding: 8 }}>Lỗi: {error}</Text>}

      <FlatList
        data={products}
        keyExtractor={(it) => it.product_id}
        renderItem={renderItem}
        // 👇 chừa chỗ cho footer + safe area để không bị đè
        contentContainerStyle={{ paddingBottom: insets.bottom + FOOTER_HEIGHT + 10 }}
      />

      {/* Footer nút nổi, tôn trọng safe area */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: insets.bottom,
          backgroundColor: 'white',
          borderTopWidth: 1,
          borderColor: '#eee',
          paddingVertical: 12,
          paddingHorizontal: 16,
          alignItems: 'flex-start',
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 3,
        }}
      >
        <Link href="/cart">🛒 Xem giỏ hàng</Link>
      </View>
    </SafeAreaView>
  );
}
