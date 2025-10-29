export type Product = {
product_id: string;
name: string;
price: number;
stock: number;
};


export type CartRow = {
id: number;
product_id: string;
qty: number;
};


export type CartItemView = {
id: number;
product_id: string;
name: string;
price: number;
stock: number;
qty: number;
lineTotal: number;
};