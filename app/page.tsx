import { getProducts, getStockCount } from "@/lib/db";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { Zap, QrCode, Clock, Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProducts();
  
  // Get stock counts for all products
  const productsWithStock = await Promise.all(
    products.map(async (product) => ({
      product,
      stockCount: await getStockCount(product.id),
    }))
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/40">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />
          
          <div className="container relative mx-auto px-4 py-16 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-balance">
                Deku <span className="text-primary">Store</span>
              </h1>
              <p className="mt-2 text-xl font-medium text-primary">Plus Ultra!</p>
              <p className="mt-6 text-lg text-muted-foreground text-pretty">
                Sedia berbagai produk digital premium dengan harga terjangkau. 
                Pembayaran otomatis via QRIS, akun langsung dikirim setelah bayar!
              </p>
            </div>

            {/* Features */}
            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
              <FeatureCard 
                icon={<Zap className="h-5 w-5" />} 
                title="Instan" 
                description="Proses otomatis 24/7" 
              />
              <FeatureCard 
                icon={<QrCode className="h-5 w-5" />} 
                title="QRIS" 
                description="Bayar semua e-wallet" 
              />
              <FeatureCard 
                icon={<Clock className="h-5 w-5" />} 
                title="Cepat" 
                description="Akun dikirim < 1 menit" 
              />
              <FeatureCard 
                icon={<Shield className="h-5 w-5" />} 
                title="Garansi" 
                description="Sesuai ketentuan" 
              />
            </div>
          </div>
        </section>

        {/* Products Section */}
        <section className="container mx-auto px-4 py-12">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Katalog Produk</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pilih produk dan bayar via QRIS
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                {products.length} produk tersedia
              </p>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-12 text-center">
              <p className="text-muted-foreground">Belum ada produk tersedia.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {productsWithStock.map(({ product, stockCount }) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  stockCount={stockCount} 
                />
              ))}
            </div>
          )}
        </section>

        {/* How to Order Section */}
        <section className="border-t border-border/40 bg-card/30">
          <div className="container mx-auto px-4 py-12">
            <h2 className="mb-8 text-center text-2xl font-bold">Cara Order</h2>
            
            <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-4">
              <StepCard 
                step="1" 
                title="Pilih Produk" 
                description="Pilih produk yang ingin dibeli" 
              />
              <StepCard 
                step="2" 
                title="Bayar QRIS" 
                description="Scan QR dan bayar tepat nominal" 
              />
              <StepCard 
                step="3" 
                title="Tunggu Verifikasi" 
                description="Sistem cek pembayaran otomatis" 
              />
              <StepCard 
                step="4" 
                title="Terima Akun" 
                description="Akun langsung tampil di layar" 
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function FeatureCard({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
}) {
  return (
    <div className="rounded-lg border border-border/40 bg-card/50 p-4 text-center backdrop-blur-sm">
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function StepCard({ 
  step, 
  title, 
  description 
}: { 
  step: string; 
  title: string; 
  description: string; 
}) {
  return (
    <div className="relative rounded-lg border border-border/40 bg-card/50 p-4 text-center">
      <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
        {step}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
