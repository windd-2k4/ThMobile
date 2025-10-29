// src/db/cart.repo.ts
import { runAsync } from './db';
import { getProduct } from './product.repo';
import type { CartItemView, CartRow } from '../models/types';

export async function getCart(): Promise<CartRow[]> {
  const { rows } = await runAsync<CartRow>(
    'SELECT * FROM cart_items ORDER BY id DESC'
  );
  return rows;
}

export async function getCartView(): Promise<CartItemView[]> {
  const { rows } = await runAsync<CartItemView>(
    `SELECT ci.id, ci.product_id, ci.qty, p.name, p.price, p.stock,
            (ci.qty * p.price) AS lineTotal
     FROM cart_items ci
     JOIN products p ON p.product_id = ci.product_id
     ORDER BY p.name`
  );
  return rows;
}

/** Thêm vào giỏ (inc mặc định = 1) */
export async function addToCart(product_id: string, inc: number = 1) {
  const p = await getProduct(product_id);
  if (!p) throw new Error('Product not found');

  const sel = await runAsync<{ qty: number }>(
    'SELECT qty FROM cart_items WHERE product_id=?',
    [product_id]
  );
  const currentQty = sel.rows[0]?.qty ?? 0;
  const newQty = currentQty + inc;

  if (newQty <= 0) throw new Error('Số lượng không hợp lệ');
  if (newQty > p.stock) throw new Error('Vượt quá tồn kho');

  if (currentQty === 0) {
    await runAsync(
      'INSERT INTO cart_items(product_id, qty) VALUES(?, ?)',
      [product_id, newQty]
    );
  } else {
    await runAsync(
      'UPDATE cart_items SET qty=? WHERE product_id=?',
      [newQty, product_id]
    );
  }
}

/** Cập nhật số lượng theo id của cart_items */
export async function updateQty(id: number, qty: number) {
  if (qty <= 0) throw new Error('Số lượng phải > 0');

  const pr = await runAsync<{ product_id: string }>(
    'SELECT product_id FROM cart_items WHERE id=?',
    [id]
  );
  const pid = pr.rows[0]?.product_id;
  if (!pid) throw new Error('Item not found');

  const p = await getProduct(pid);
  if (!p) throw new Error('Product not found');
  if (qty > p.stock) throw new Error('Vượt quá tồn kho');

  await runAsync('UPDATE cart_items SET qty=? WHERE id=?', [qty, id]);
}

export async function removeItem(id: number) {
  await runAsync('DELETE FROM cart_items WHERE id=?', [id]);
}

export async function clearCart() {
  await runAsync('DELETE FROM cart_items');
}

export async function cartTotals() {
  const view = await getCartView();
  const subtotal = view.reduce((s, it) => s + it.lineTotal, 0);
  return { subtotal, count: view.length };
}

/** Checkout đơn giản: trừ tồn nếu đủ rồi clear giỏ */
export async function checkout() {
  const items = await getCartView();
  for (const it of items) {
    await runAsync(
      'UPDATE products SET stock = stock - ? WHERE product_id=? AND stock >= ?',
      [it.qty, it.product_id, it.qty]
    );
  }
  await clearCart();
}
