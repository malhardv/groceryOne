import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { Product } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, cart, updateQuantity, removeFromCart } = useStore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  
  const cartItem = cart.find(item => item.product.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = async () => {
    setIsAdding(true);
    addToCart(product);
    toast({
      title: "Added to cart!",
      description: `${product.name} has been added to your cart.`,
    });
    setTimeout(() => setIsAdding(false), 300);
  };

  const handleIncrement = () => {
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      removeFromCart(product.id);
    }
  };

  return (
    <Card className="group hover:shadow-card transition-all duration-300 hover:-translate-y-1 bg-gradient-card border-0 overflow-hidden">
      <CardContent className="p-0">
        <div className="relative overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {!product.inStock && (
            <Badge className="absolute top-2 right-2 bg-destructive text-destructive-foreground">
              Out of Stock
            </Badge>
          )}
        </div>
        
        <div className="p-4">
          <div className="mb-2">
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground">{product.unit}</p>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-primary">₹{product.price}</span>
              <span className="text-xs text-muted-foreground">per {product.unit}</span>
            </div>
            
            {quantity === 0 ? (
              <Button
                onClick={handleAddToCart}
                disabled={!product.inStock || isAdding}
                className="bg-gradient-primary hover:bg-primary-hover text-primary-foreground shadow-button transition-all duration-300"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleDecrement}
                  variant="outline"
                  size="sm"
                  className="w-8 h-8 p-0 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Minus className="w-3 h-3" />
                </Button>
                <span className="font-semibold text-primary min-w-[20px] text-center">
                  {quantity}
                </span>
                <Button
                  onClick={handleIncrement}
                  variant="outline"
                  size="sm"
                  className="w-8 h-8 p-0 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}