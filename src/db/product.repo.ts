import { runAsync } from './db';
import type { Product } from '../models/types';


export async function seedProducts() {
// Chỉ seed khi bảng rỗng
const count = await runAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM products');
if ((count.rows[0]?.cnt ?? 0) > 0) return;


const samples: Product[] = [
{ product_id: 'P001', name: 'Áo thun', price: 99000, stock: 12 },
{ product_id: 'P002', name: 'Quần jeans', price: 349000, stock: 7 },
{ product_id: 'P003', name: 'Giày sneaker', price: 799000, stock: 5 },
{ product_id: 'P004', name: 'Mũ lưỡi trai', price: 159000, stock: 20 },
];


for (const p of samples) {
await runAsync(
'INSERT OR REPLACE INTO products(product_id, name, price, stock) VALUES(?,?,?,?)',
[p.product_id, p.name, p.price, p.stock]
);
}
}


export async function listProducts(): Promise<Product[]> {
const { rows } = await runAsync<Product>('SELECT * FROM products ORDER BY name');
return rows;
}


export async function getProduct(product_id: string): Promise<Product | undefined> {
const { rows } = await runAsync<Product>('SELECT * FROM products WHERE product_id=?', [product_id]);
return rows[0];
}


export async function decreaseStock(product_id: string, delta: number) {
// Dùng CHECK để không âm tồn kho
await runAsync(
'UPDATE products SET stock = MAX(0, stock - ?) WHERE product_id=?',
[delta, product_id]
);
}