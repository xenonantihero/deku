import { NextResponse } from "next/server";
import { getStock, addStock, getProduct } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/stock/[id] - Get stock for a product
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProduct(id);
    
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const stock = await getStock(id);
    
    return NextResponse.json({ 
      success: true, 
      data: { 
        productId: id,
        productName: product.name,
        count: stock.length,
        items: stock 
      } 
    });
  } catch (error) {
    console.error("Error fetching stock:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil stok" },
      { status: 500 }
    );
  }
}

// POST /api/stock/[id] - Add stock for a product
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { items } = body; // items: string[] atau items: string (newline separated)

    const product = await getProduct(id);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    let stockItems: string[];
    if (Array.isArray(items)) {
      stockItems = items;
    } else if (typeof items === "string") {
      stockItems = items.split("\n").map((s: string) => s.trim()).filter(Boolean);
    } else {
      return NextResponse.json(
        { success: false, message: "Format items tidak valid" },
        { status: 400 }
      );
    }

    if (stockItems.length === 0) {
      return NextResponse.json(
        { success: false, message: "Tidak ada stok untuk ditambahkan" },
        { status: 400 }
      );
    }

    const newCount = await addStock(id, stockItems);

    return NextResponse.json({ 
      success: true, 
      data: { 
        productId: id,
        addedCount: stockItems.length,
        totalCount: newCount 
      } 
    });
  } catch (error) {
    console.error("Error adding stock:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menambah stok" },
      { status: 500 }
    );
  }
}
