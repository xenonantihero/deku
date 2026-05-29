import { NextResponse } from "next/server";
import { checkDepositStatus } from "@/lib/ramashop";
import { getOrderByDepositId, updateOrderByDepositId, popStock } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/payment/status/[depositId] - Check payment status
export async function GET(
  request: Request,
  { params }: { params: Promise<{ depositId: string }> }
) {
  try {
    const { depositId } = await params;

    // Get order from database
    const order = await getOrderByDepositId(depositId);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order tidak ditemukan" },
        { status: 404 }
      );
    }

    // If already processed, return current status
    if (order.status === "SUKSES") {
      return NextResponse.json({
        success: true,
        data: {
          status: "success",
          order: {
            id: order.id,
            productName: order.productName,
            totalAmount: order.totalAmount,
            deliveredAccount: order.deliveredAccount,
            paidAt: order.paidAt,
          },
        },
      });
    }

    if (order.status === "EXPIRED") {
      return NextResponse.json({
        success: true,
        data: {
          status: "expired",
          order: {
            id: order.id,
            productName: order.productName,
            totalAmount: order.totalAmount,
          },
        },
      });
    }

    if (order.status === "STOK_HABIS") {
      return NextResponse.json({
        success: true,
        data: {
          status: "out_of_stock",
          order: {
            id: order.id,
            productName: order.productName,
            totalAmount: order.totalAmount,
          },
        },
      });
    }

    // Check with Ramashop
    const depositStatus = await checkDepositStatus(depositId);

    if (depositStatus.status === "success" || depositStatus.status === "already") {
      // Payment successful - deliver product
      const account = await popStock(order.productId);

      if (!account) {
        // Out of stock
        await updateOrderByDepositId(depositId, {
          status: "STOK_HABIS",
          paidAt: depositStatus.paidAt || new Date().toISOString(),
        });

        return NextResponse.json({
          success: true,
          data: {
            status: "out_of_stock",
            message: "Pembayaran diterima tapi stok habis. Hubungi admin untuk refund.",
            order: {
              id: order.id,
              productName: order.productName,
              totalAmount: order.totalAmount,
            },
          },
        });
      }

      // Update order as successful
      await updateOrderByDepositId(depositId, {
        status: "SUKSES",
        deliveredAccount: account,
        paidAt: depositStatus.paidAt || new Date().toISOString(),
      });

      return NextResponse.json({
        success: true,
        data: {
          status: "success",
          order: {
            id: order.id,
            productName: order.productName,
            totalAmount: order.totalAmount,
            deliveredAccount: account,
            paidAt: depositStatus.paidAt || new Date().toISOString(),
          },
        },
      });
    }

    // Check if expired
    const expiredAt = new Date(order.expiredAt);
    if (new Date() > expiredAt) {
      await updateOrderByDepositId(depositId, { status: "EXPIRED" });
      
      return NextResponse.json({
        success: true,
        data: {
          status: "expired",
          order: {
            id: order.id,
            productName: order.productName,
            totalAmount: order.totalAmount,
          },
        },
      });
    }

    // Still pending
    return NextResponse.json({
      success: true,
      data: {
        status: "pending",
        order: {
          id: order.id,
          productName: order.productName,
          totalAmount: order.totalAmount,
          expiredAt: order.expiredAt,
        },
      },
    });
  } catch (error) {
    console.error("Error checking payment status:", error);
    const message = error instanceof Error ? error.message : "Gagal cek status pembayaran";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
