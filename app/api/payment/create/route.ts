import { NextResponse } from "next/server";
import { createDeposit } from "@/lib/ramashop";
import { getProduct, getStockCount, createOrder } from "@/lib/db";

export const dynamic = "force-dynamic";

// POST /api/payment/create - Create QRIS payment
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, customerEmail } = body;

    if (!productId) {
      return NextResponse.json(
        { success: false, message: "Product ID wajib diisi" },
        { status: 400 }
      );
    }

    // Get product
    const product = await getProduct(productId);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check stock
    const stockCount = await getStockCount(productId);
    if (stockCount === 0) {
      return NextResponse.json(
        { success: false, message: "Stok habis" },
        { status: 400 }
      );
    }

    // Create deposit via Ramashop
    const deposit = await createDeposit(product.price);

    // Create order
    const order = await createOrder({
      depositId: deposit.depositId,
      productId,
      productName: product.name,
      customerEmail,
      amount: deposit.amount,
      uniqueCode: deposit.uniqueCode,
      totalAmount: deposit.totalAmount,
      status: "PENDING",
      qrImage: deposit.qrImage,
      qrString: deposit.qrString,
      expiredAt: deposit.expiredAt,
    });

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        depositId: deposit.depositId,
        productName: product.name,
        amount: deposit.amount,
        uniqueCode: deposit.uniqueCode,
        totalAmount: deposit.totalAmount,
        qrImage: deposit.qrImage,
        qrString: deposit.qrString,
        expiredAt: deposit.expiredAt,
      },
    });
  } catch (error) {
    console.error("Error creating payment:", error);
    const message = error instanceof Error ? error.message : "Gagal membuat pembayaran";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
