// app/invoice.tsx
import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { getCartView, cartTotals, checkout } from '../src/db/cart.repo';
import type { CartItemView } from '../src/models/types';

export default function InvoiceScreen() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<CartItemView[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [includeVAT, setIncludeVAT] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const data = await getCartView();
      setItems(data);
      const t = await cartTotals();
      setSubtotal(t.subtotal);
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

  const vat = useMemo(() => (includeVAT ? subtotal * 0.1 : 0), [subtotal, includeVAT]);
  const total = useMemo(() => subtotal + vat, [subtotal, vat]);

  const renderItem = ({ item }: { item: CartItemView }) => (
    <View style={{ padding: 12, borderBottomWidth: 1, borderColor: '#eee' }}>
      <Text style={{ fontWeight: '600' }}>{item.name}</Text>
      <Text>
        {item.qty} x {item.price.toLocaleString()} đ = {item.lineTotal.toLocaleString()} đ
      </Text>
    </View>
  );

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  const now = new Date();

  return (
    <View style={{ flex: 1 }}>
      {error && <Text style={{ color: 'red', padding: 8 }}>Lỗi: {error}</Text>}

      <View style={{ padding: 12 }}>
        <Text>
          Ngày: {now.toLocaleDateString()} {now.toLocaleTimeString()}
        </Text>
      </View>

      <FlatList data={items} keyExtractor={(it) => String(it.id)} renderItem={renderItem} />

      <View style={{ padding: 12, borderTopWidth: 1, borderColor: '#eee' }}>
        <Pressable
          onPress={() => setIncludeVAT((v) => !v)}
          style={{ backgroundColor: '#6c757d', padding: 8, borderRadius: 6, marginBottom: 8 }}
        >
          <Text style={{ color: 'white' }}>VAT 10%: {includeVAT ? 'BẬT' : 'TẮT'}</Text>
        </Pressable>

        <Text>Tạm tính: {subtotal.toLocaleString()} đ</Text>
        <Text>VAT: {vat.toLocaleString()} đ</Text>
        <Text style={{ fontWeight: '700', fontSize: 16 }}>
          Tổng cộng: {total.toLocaleString()} đ
        </Text>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <Link href="/cart">Quay lại giỏ</Link>
          <Pressable
            onPress={async () => {
              try {
                await checkout();
                await refresh();
              } catch (e: any) {
                setError(e?.message ?? 'Thanh toán lỗi');
              }
            }}
            style={{ backgroundColor: '#28a745', padding: 10, borderRadius: 8 }}
          >
            <Text style={{ color: 'white' }}>Thanh toán</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
