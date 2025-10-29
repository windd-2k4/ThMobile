// app/cart.tsx
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCartView, updateQty, removeItem } from '../src/db/cart.repo';
import type { CartItemView } from '../src/models/types';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<CartItemView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const data = await getCartView();
      setItems(data);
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

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  const renderItem = ({ item }: { item: CartItemView }) => (
    <View
      style={{
        padding: 12,
        borderBottomWidth: 1,
        borderColor: '#eee',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '600' }}>{item.name}</Text>
        <Text>Giá: {item.price.toLocaleString()} đ</Text>
        <Text>Tồn: {item.stock}</Text>
        <Text>Số lượng: {item.qty}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* +1 */}
        <Pressable
          onPress={async () => {
            try {
              await updateQty(item.id, item.qty + 1);
              await refresh();
            } catch (err: any) {
              setError(err?.message ?? 'Không tăng được');
            }
          }}
          style={{
            marginLeft: 8,
            backgroundColor: '#28a745',
            padding: 8,
            borderRadius: 6,
          }}
        >
          <Text style={{ color: 'white' }}>+1</Text>
        </Pressable>

        {/* -1 */}
        <Pressable
          onPress={async () => {
            try {
              await updateQty(item.id, item.qty - 1);
              await refresh();
            } catch (err: any) {
              setError(err?.message ?? 'Không giảm được');
            }
          }}
          style={{
            marginLeft: 8,
            backgroundColor: '#6c757d',
            padding: 8,
            borderRadius: 6,
          }}
        >
          <Text style={{ color: 'white' }}>-1</Text>
        </Pressable>

        {/* Xóa */}
        <Pressable
          onPress={async () => {
            try {
              await removeItem(item.id);
              await refresh();
            } catch (err: any) {
              setError(err?.message ?? 'Không xóa được');
            }
          }}
          style={{
            marginLeft: 8,
            backgroundColor: '#dc3545',
            padding: 8,
            borderRadius: 6,
          }}
        >
          <Text style={{ color: 'white' }}>Xóa</Text>
        </Pressable>
      </View>
    </View>
  );

  const FOOTER_HEIGHT = 60;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
      {error && <Text style={{ color: 'red', padding: 8 }}>Lỗi: {error}</Text>}

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FOOTER_HEIGHT + 10,
        }}
      />

      {/* Footer nút nổi */}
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
          flexDirection: 'row',
          justifyContent: 'space-between',
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 3,
        }}
      >
        <Link href="/">⬅️ Sản phẩm</Link>
        <Link href="/invoice">Xem Hoá đơn ➡️</Link>
      </View>
    </SafeAreaView>
  );
}
