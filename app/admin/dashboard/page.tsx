"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Package,
  ShoppingCart,
  DollarSign,
  Database,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Edit,
  Wallet,
} from "lucide-react";
import type { Product, Order } from "@/lib/types";

interface Stats {
  totalProducts: number;
  totalStock: number;
  totalOrders: number;
  successOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  ramashopBalance: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<(Product & { stockCount: number })[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "stock" | "orders">("overview");

  // Product form
  const [productForm, setProductForm] = useState({ id: "", name: "", price: "", description: "", category: "" });
  const [addingProduct, setAddingProduct] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);

  // Stock form
  const [selectedProductForStock, setSelectedProductForStock] = useState<string>("");
  const [stockInput, setStockInput] = useState("");
  const [addingStock, setAddingStock] = useState(false);
  const [stockDialogOpen, setStockDialogOpen] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, productsRes, ordersRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/products"),
        fetch("/api/orders"),
      ]);

      const [statsData, productsData, ordersData] = await Promise.all([
        statsRes.json(),
        productsRes.json(),
        ordersRes.json(),
      ]);

      if (statsData.success) setStats(statsData.data);
      
      if (productsData.success) {
        // Get stock counts for each product
        const productsWithStock = await Promise.all(
          productsData.data.map(async (p: Product) => {
            const stockRes = await fetch(`/api/stock/${p.id}`);
            const stockData = await stockRes.json();
            return { ...p, stockCount: stockData.success ? stockData.data.count : 0 };
          })
        );
        setProducts(productsWithStock);
      }
      
      if (ordersData.success) setOrders(ordersData.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/login");
        const data = await res.json();
        if (!data.authenticated) {
          window.location.href = "/admin";
          return;
        }
        fetchData();
      } catch (err) {
        console.error("Error checking auth:", err);
        window.location.href = "/admin";
      }
    }
    checkAuth();
  }, [fetchData]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/login", { method: "DELETE" });
      window.location.href = "/admin";
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingProduct(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...productForm,
          price: Number(productForm.price),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setProductForm({ id: "", name: "", price: "", description: "", category: "" });
        setProductDialogOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error("Error adding product:", err);
    } finally {
      setAddingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Yakin hapus produk ini?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) fetchData();
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForStock || !stockInput.trim()) return;

    setAddingStock(true);

    try {
      const res = await fetch(`/api/stock/${selectedProductForStock}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: stockInput }),
      });

      const data = await res.json();
      if (data.success) {
        setStockInput("");
        setStockDialogOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error("Error adding stock:", err);
    } finally {
      setAddingStock(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center">
          <Spinner className="h-8 w-8" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 p-4">
        <div className="container mx-auto">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">Kelola toko Deku Store</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6 flex gap-2 overflow-x-auto">
            {(["overview", "products", "stock", "orders"] as const).map((tab) => (
              <Button
                key={tab}
                variant={activeTab === tab ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab)}
                className="capitalize"
              >
                {tab === "overview" && "Overview"}
                {tab === "products" && "Produk"}
                {tab === "stock" && "Stok"}
                {tab === "orders" && "Orders"}
              </Button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && stats && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Produk</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalProducts}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Stok</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStock}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Order Sukses</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stats.successOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.pendingOrders} pending
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatPrice(stats.totalRevenue)}</div>
                </CardContent>
              </Card>

              <Card className="sm:col-span-2 lg:col-span-4">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Saldo Ramashop</CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPrice(stats.ramashopBalance)}</div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Tambah Produk
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Tambah Produk Baru</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddProduct} className="space-y-4">
                      <Input
                        placeholder="ID Produk (angka)"
                        value={productForm.id}
                        onChange={(e) => setProductForm({ ...productForm, id: e.target.value })}
                        required
                      />
                      <Input
                        placeholder="Nama Produk"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        required
                      />
                      <Input
                        type="number"
                        placeholder="Harga"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        required
                      />
                      <Input
                        placeholder="Kategori (opsional)"
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      />
                      <Textarea
                        placeholder="Deskripsi (opsional)"
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      />
                      <Button type="submit" className="w-full" disabled={addingProduct}>
                        {addingProduct ? <Spinner className="mr-2 h-4 w-4" /> : null}
                        Tambah
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <Card key={product.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <Badge variant="outline" className="mb-2">ID: {product.id}</Badge>
                          <CardTitle className="text-base">{product.name}</CardTitle>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-primary">{formatPrice(product.price)}</p>
                        <Badge variant={product.stockCount > 0 ? "default" : "destructive"}>
                          {product.stockCount} stok
                        </Badge>
                      </div>
                      {product.category && (
                        <p className="mt-2 text-xs text-muted-foreground">{product.category}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Stock Tab */}
          {activeTab === "stock" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={stockDialogOpen} onOpenChange={setStockDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Tambah Stok
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Tambah Stok Akun</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddStock} className="space-y-4">
                      <select
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={selectedProductForStock}
                        onChange={(e) => setSelectedProductForStock(e.target.value)}
                        required
                      >
                        <option value="">Pilih Produk</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            [{p.id}] {p.name}
                          </option>
                        ))}
                      </select>
                      <Textarea
                        placeholder="Masukkan akun (1 per baris)&#10;Contoh:&#10;email1@mail.com|password1&#10;email2@mail.com|password2"
                        value={stockInput}
                        onChange={(e) => setStockInput(e.target.value)}
                        rows={8}
                        required
                      />
                      <Button type="submit" className="w-full" disabled={addingStock}>
                        {addingStock ? <Spinner className="mr-2 h-4 w-4" /> : null}
                        Tambah Stok
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="rounded-lg border">
                <table className="w-full">
                  <thead className="border-b bg-muted/50">
                    <tr>
                      <th className="p-3 text-left text-sm font-medium">ID</th>
                      <th className="p-3 text-left text-sm font-medium">Produk</th>
                      <th className="p-3 text-left text-sm font-medium">Stok</th>
                      <th className="p-3 text-left text-sm font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="border-b last:border-0">
                        <td className="p-3 text-sm">{product.id}</td>
                        <td className="p-3 text-sm font-medium">{product.name}</td>
                        <td className="p-3 text-sm">{product.stockCount}</td>
                        <td className="p-3">
                          <Badge variant={product.stockCount > 0 ? "default" : "destructive"}>
                            {product.stockCount > 0 ? "Tersedia" : "Habis"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <div className="rounded-lg border overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead className="border-b bg-muted/50">
                    <tr>
                      <th className="p-3 text-left text-sm font-medium">Order ID</th>
                      <th className="p-3 text-left text-sm font-medium">Produk</th>
                      <th className="p-3 text-left text-sm font-medium">Total</th>
                      <th className="p-3 text-left text-sm font-medium">Status</th>
                      <th className="p-3 text-left text-sm font-medium">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                          Belum ada order
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr key={order.id} className="border-b last:border-0">
                          <td className="p-3 text-sm font-mono">{order.id}</td>
                          <td className="p-3 text-sm">{order.productName}</td>
                          <td className="p-3 text-sm">{formatPrice(order.totalAmount)}</td>
                          <td className="p-3">
                            <Badge
                              variant={
                                order.status === "SUKSES"
                                  ? "default"
                                  : order.status === "PENDING"
                                  ? "secondary"
                                  : "destructive"
                              }
                            >
                              {order.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-sm text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
