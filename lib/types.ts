// Types untuk Deku Store

export interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  category?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  depositId: string;
  productId: string;
  productName: string;
  customerEmail?: string;
  amount: number;
  uniqueCode: number;
  totalAmount: number;
  status: "PENDING" | "SUKSES" | "EXPIRED" | "STOK_HABIS";
  deliveredAccount?: string;
  qrImage?: string;
  qrString?: string;
  expiredAt: string;
  createdAt: string;
  paidAt?: string;
}

export interface DepositResponse {
  depositId: string;
  amount: number;
  uniqueCode: number;
  totalAmount: number;
  qrImage: string;
  qrString: string;
  status: string;
  expiredAt: string;
}

export interface DepositStatusResponse {
  status: "pending" | "success" | "already";
  paidAmount?: number;
  paidAt?: string;
}
