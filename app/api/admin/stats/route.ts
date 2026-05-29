import { NextResponse } from "next/server";
import { checkBalance } from "@/lib/ramashop";
import { getProducts, getOrders, getStockCount } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/admin/stats - Get dashboard statistics
export async function GET() {
  try {
    const [products, orders] = await Promise.all([
      getProducts(),
      getOrders(),
    ]);

    // Get total stock
    let totalStock = 0;
    for (const product of products) {
      totalStock += await getStockCount(product.id);
    }

    // Calculate stats
    const successOrders = orders.filter((o) => o.status === "SUKSES");
    const pendingOrders = orders.filter((o) => o.status === "PENDING");
    const totalRevenue = successOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    // Try to get Ramashop balance
    let ramashopBalance = 0;
    try {
      ramashopBalance = await checkBalance();
    } catch {
      // Ignore if API key not set
    }

    return NextResponse.json({
      success: true,
      data: {
        totalProducts: products.length,
        totalStock,
        totalOrders: orders.length,
        successOrders: successOrders.length,
        pendingOrders: pendingOrders.length,
        totalRevenue,
        ramashopBalance,
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil statistik" },
      { status: 500 }
    );
  }
}
