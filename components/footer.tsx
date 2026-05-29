import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-card/30">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Deku Store</span>{" "}
              - Toko Produk Digital Premium
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Pembayaran otomatis via QRIS. Akun dikirim langsung setelah bayar.
            </p>
          </div>
          
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span>Made with</span>
            <Heart className="h-4 w-4 fill-primary text-primary" />
            <span>Plus Ultra!</span>
          </div>
        </div>

        <div className="mt-6 border-t border-border/40 pt-6">
          <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
            <span>24/7 Otomatis</span>
            <span className="text-border">|</span>
            <span>Bayar via QRIS</span>
            <span className="text-border">|</span>
            <span>Instan Delivery</span>
            <span className="text-border">|</span>
            <span>Garansi Produk</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
