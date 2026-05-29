"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { 
  QrCode, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Copy,
  ExternalLink,
  ArrowLeft
} from "lucide-react";

interface OrderData {
  orderId: string;
  depositId: string;
  productName: string;
  amount: number;
  uniqueCode: number;
  totalAmount: number;
  qrImage: string;
  qrString: string;
  expiredAt: string;
}

interface PaymentStatus {
  status: "pending" | "success" | "expired" | "out_of_stock";
  order: {
    id: string;
    productName: string;
    totalAmount: number;
    deliveredAccount?: string;
    paidAt?: string;
    expiredAt?: string;
  };
  message?: string;
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get("product");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Create payment on mount
  useEffect(() => {
    async function createPayment() {
      if (!productId) {
        setError("Product ID tidak ditemukan");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/payment/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        const data = await res.json();

        if (!data.success) {
          setError(data.message || "Gagal membuat pembayaran");
          setLoading(false);
          return;
        }

        setOrderData(data.data);
        setLoading(false);
      } catch (err) {
        console.error("Error creating payment:", err);
        setError("Terjadi kesalahan. Silakan coba lagi.");
        setLoading(false);
      }
    }

    createPayment();
  }, [productId]);

  // Countdown timer
  useEffect(() => {
    if (!orderData) return;

    const expiredAt = new Date(orderData.expiredAt).getTime();
    
    const updateTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((expiredAt - now) / 1000));
      setTimeLeft(diff);

      if (diff === 0 && paymentStatus?.status !== "success") {
        setPaymentStatus({
          status: "expired",
          order: {
            id: orderData.orderId,
            productName: orderData.productName,
            totalAmount: orderData.totalAmount,
          },
        });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [orderData, paymentStatus?.status]);

  // Check payment status callback
  const checkPaymentStatus = useCallback(async () => {
    if (!orderData || paymentStatus?.status === "success" || paymentStatus?.status === "expired") {
      return;
    }

    try {
      const res = await fetch(`/api/payment/status/${orderData.depositId}`);
      const data = await res.json();

      if (data.success && data.data) {
        setPaymentStatus(data.data);
      }
    } catch (err) {
      console.error("Error checking payment status:", err);
    }
  }, [orderData, paymentStatus?.status]);

  // Poll payment status
  useEffect(() => {
    if (!orderData || paymentStatus?.status === "success" || paymentStatus?.status === "expired") {
      return;
    }

    const interval = setInterval(checkPaymentStatus, 5000);
    return () => clearInterval(interval);
  }, [orderData, paymentStatus?.status, checkPaymentStatus]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <Spinner className="mx-auto h-8 w-8" />
            <p className="mt-4 text-muted-foreground">Membuat QRIS pembayaran...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <XCircle className="mx-auto h-12 w-12 text-destructive" />
              <h2 className="mt-4 text-xl font-semibold">Gagal</h2>
              <p className="mt-2 text-muted-foreground">{error}</p>
              <Link href="/">
                <Button className="mt-6 gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Beranda
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // Payment successful
  if (paymentStatus?.status === "success") {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="max-w-lg w-full">
            <CardHeader className="text-center">
              <CheckCircle2 className="mx-auto h-16 w-16 text-primary" />
              <CardTitle className="mt-4 text-2xl">Pembayaran Berhasil!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-primary/10 p-4">
                <p className="text-sm text-muted-foreground">Produk</p>
                <p className="font-semibold">{paymentStatus.order.productName}</p>
              </div>

              <div className="rounded-lg bg-primary/10 p-4">
                <p className="text-sm text-muted-foreground">Total Dibayar</p>
                <p className="text-2xl font-bold text-primary">
                  {formatPrice(paymentStatus.order.totalAmount)}
                </p>
              </div>

              {paymentStatus.order.deliveredAccount && (
                <div className="rounded-lg border-2 border-primary bg-card p-4">
                  <p className="text-sm text-muted-foreground mb-2">Data Akun</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded bg-muted p-3 text-sm font-mono break-all">
                      {paymentStatus.order.deliveredAccount}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(paymentStatus.order.deliveredAccount!)}
                    >
                      {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Simpan data akun ini. Cek bio/deskripsi toko untuk tutorial login.
                  </p>
                </div>
              )}

              <Link href="/" className="block">
                <Button className="w-full gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Beranda
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // Payment expired
  if (paymentStatus?.status === "expired" || timeLeft === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <Clock className="mx-auto h-12 w-12 text-destructive" />
              <h2 className="mt-4 text-xl font-semibold">Waktu Habis</h2>
              <p className="mt-2 text-muted-foreground">
                QRIS pembayaran sudah kadaluarsa. Silakan buat order baru.
              </p>
              <Link href="/">
                <Button className="mt-6 gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Order Ulang
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // Out of stock after payment
  if (paymentStatus?.status === "out_of_stock") {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <AlertTriangle className="mx-auto h-12 w-12 text-yellow-500" />
              <h2 className="mt-4 text-xl font-semibold">Stok Habis</h2>
              <p className="mt-2 text-muted-foreground">
                Pembayaran diterima tapi stok habis. Hubungi admin untuk refund.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Order ID: {paymentStatus.order.id}
              </p>
              <Link href="/">
                <Button className="mt-6 gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Beranda
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // Waiting for payment
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 p-4">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader className="text-center border-b">
              <div className="flex items-center justify-center gap-2 text-primary">
                <QrCode className="h-6 w-6" />
                <CardTitle>Scan QRIS untuk Bayar</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                {/* QR Code */}
                <div className="flex flex-col items-center">
                  {orderData?.qrImage && (
                    <div className="rounded-lg bg-white p-4">
                      <Image
                        src={orderData.qrImage}
                        alt="QRIS Payment"
                        width={250}
                        height={250}
                        className="rounded"
                      />
                    </div>
                  )}
                  
                  {/* Timer */}
                  <div className="mt-4 flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Bayar sebelum:</span>
                    <span className={`font-mono font-bold ${timeLeft < 60 ? "text-destructive" : "text-primary"}`}>
                      {formatTime(timeLeft)}
                    </span>
                  </div>
                </div>

                {/* Payment Details */}
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground">Produk</p>
                    <p className="font-semibold">{orderData?.productName}</p>
                  </div>

                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground">Harga</p>
                    <p className="font-semibold">{formatPrice(orderData?.amount || 0)}</p>
                  </div>

                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground">Kode Unik</p>
                    <p className="font-semibold">+{orderData?.uniqueCode}</p>
                  </div>

                  <div className="rounded-lg bg-primary/10 border-2 border-primary p-4">
                    <p className="text-sm text-muted-foreground">Total Bayar</p>
                    <p className="text-2xl font-bold text-primary">
                      {formatPrice(orderData?.totalAmount || 0)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-600 dark:text-yellow-500">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                    <span>Bayar tepat sesuai nominal untuk proses otomatis!</span>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-muted/50 p-4">
                <Spinner className="h-4 w-4" />
                <span className="text-sm text-muted-foreground">
                  Menunggu pembayaran... (auto-refresh)
                </span>
              </div>

              {/* Order ID */}
              <div className="mt-4 text-center text-xs text-muted-foreground">
                Order ID: {orderData?.orderId}
              </div>
            </CardContent>
          </Card>

          <div className="mt-4 text-center">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-1 inline h-4 w-4" />
              Batalkan dan kembali ke beranda
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
