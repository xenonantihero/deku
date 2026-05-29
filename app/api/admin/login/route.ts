import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const SESSION_NAME = "deku_admin_session";

// POST /api/admin/login
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;

    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, message: "Password salah" },
        { status: 401 }
      );
    }

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set(SESSION_NAME, "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return NextResponse.json({ success: true, message: "Login berhasil" });
  } catch (error) {
    console.error("Error logging in:", error);
    return NextResponse.json(
      { success: false, message: "Gagal login" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/login - Logout
export async function DELETE() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_NAME);
    return NextResponse.json({ success: true, message: "Logout berhasil" });
  } catch (error) {
    console.error("Error logging out:", error);
    return NextResponse.json(
      { success: false, message: "Gagal logout" },
      { status: 500 }
    );
  }
}

// GET /api/admin/login - Check session
export async function GET() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get(SESSION_NAME);

    if (session?.value === "authenticated") {
      return NextResponse.json({ success: true, authenticated: true });
    }

    return NextResponse.json({ success: true, authenticated: false });
  } catch (error) {
    console.error("Error checking session:", error);
    return NextResponse.json({ success: true, authenticated: false });
  }
}
