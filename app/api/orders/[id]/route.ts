import { NextResponse } from "next/server";
import { getOrder } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/orders/[id] - Get single order
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await getOrder(id);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil order" },
      { status: 500 }
    );
  }
}
