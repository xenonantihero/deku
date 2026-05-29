"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingCart, Zap, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  stockCount: number;
}

export function ProductCard({ product, stockCount }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isOutOfStock = stockCount === 0;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case "Video Editor":
        return <Zap className="h-4 w-4" />;
      case "Design":
        return <Shield className="h-4 w-4" />;
      case "Streaming":
        return <Clock className="h-4 w-4" />;
      default:
        return <ShoppingCart className="h-4 w-4" />;
    }
  };

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-300 ${
        isHovered ? "glow-primary scale-[1.02]" : ""
      } ${isOutOfStock ? "opacity-60" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Category Badge */}
      {product.category && (
        <Badge
          variant="secondary"
          className="absolute top-3 right-3 flex items-center gap-1"
        >
          {getCategoryIcon(product.category)}
          {product.category}
        </Badge>
      )}

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-xl">
            {product.id}
          </div>
        </div>
        <CardTitle className="mt-3 text-lg leading-tight text-balance">
          {product.name}
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground line-clamp-2">
          {product.description || "Produk digital premium dengan harga terjangkau"}
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-primary">
              {formatPrice(product.price)}
            </p>
          </div>
          <Badge variant={isOutOfStock ? "destructive" : "outline"}>
            {isOutOfStock ? "Habis" : `${stockCount} stok`}
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        {isOutOfStock ? (
          <Button disabled className="w-full">
            Stok Habis
          </Button>
        ) : (
          <Link href={`/checkout/new?product=${product.id}`} className="w-full">
            <Button className="w-full gap-2 glow-primary">
              <ShoppingCart className="h-4 w-4" />
              Beli Sekarang
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
