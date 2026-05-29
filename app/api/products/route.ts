import { NextResponse } from "next/server";
import { getProducts, addProduct } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/products - Get all products
export async function GET() {
  try {
    const products = await getProducts();
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil produk" },
      { status: 500 }
    );
  }
}

// POST /api/products - Add new product
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, price, description, category } = body;

    if (!id || !name || !price) {
      return NextResponse.json(
        { success: false, message: "ID, nama, dan harga wajib diisi" },
        { status: 400 }
      );
    }

    const product = await addProduct({
      id,
      name,
      price: Number(price),
      description,
      category,
    });

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Error adding product:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menambah produk" },
      { status: 500 }
    );
  }
}
