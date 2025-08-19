import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { coupons } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

export default function Cart() {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeFromCart } = useStore();
  const { toast } = useToast();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const total = subtotal + deliveryFee - discount;

  const applyCoupon = () => {
    const coupon = coupons.find(c => c.code === couponCode.toUpperCase());
    
    if (!coupon) {
      toast({
        title: "Invalid coupon",
        description: "Please enter a valid coupon code.",
        variant: "destructive",
      });
      return;
    }
    
    if (appliedCoupon === coupon.code) {
      toast({
        title: "Coupon already applied",
        description: "This coupon is already applied to your order.",
        variant: "destructive",
      });
      return;
    }
    
    let discountAmount = 0;
    if (coupon.type === 'percentage') {
      discountAmount = Math.floor((subtotal * coupon.discount) / 100);
    } else {
      discountAmount = Math.min(coupon.discount, subtotal);
    }
    
    setDiscount(discountAmount);
    setAppliedCoupon(coupon.code);
    setCouponCode('');
    
    toast({
      title: "Coupon applied!",
      description: `You saved ₹${discountAmount} with code ${coupon.code}`,
    });
  };

  const removeCoupon = () => {
    setDiscount(0);
    setAppliedCoupon(null);
    toast({
      title: "Coupon removed",
      description: "Coupon discount has been removed from your order.",
    });
  };

  const proceedToPayment = () => {
    if (cart.length === 0) return;
    
    // Store order details in session storage for payment page
    sessionStorage.setItem('orderDetails', JSON.stringify({
      items: cart,
      subtotal,
      deliveryFee,
      discount,
      total,
      appliedCoupon
    }));
    
    navigate('/payment');
  };

  if (cart.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-6">🛒</div>
        <h2 className="text-2xl font-bold text-foreground mb-4">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some delicious items to get started!</p>
        <Button 
          onClick={() => navigate('/')}
          className="bg-gradient-primary hover:bg-primary-hover text-primary-foreground shadow-button"
        >
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <Card key={item.product.id} className="bg-gradient-card border-0 shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{item.product.name}</h3>
                    <p className="text-sm text-muted-foreground">{item.product.unit}</p>
                    <p className="text-lg font-bold text-primary">₹{item.product.price}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      variant="outline"
                      size="sm"
                      className="w-8 h-8 p-0 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="font-semibold text-primary min-w-[40px] text-center">
                      {item.quantity}
                    </span>
                    <Button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      variant="outline"
                      size="sm"
                      className="w-8 h-8 p-0 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-bold text-foreground">
                      ₹{item.product.price * item.quantity}
                    </p>
                    <Button
                      onClick={() => removeFromCart(item.product.id)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 mt-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="bg-gradient-card border-0 shadow-card sticky top-24">
            <CardHeader>
              <CardTitle className="text-foreground">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Coupon Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Tag className="w-4 h-4" />
                  Apply Coupon
                </div>
                
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-primary/10 text-primary p-3 rounded-lg">
                    <span className="font-medium">{appliedCoupon}</span>
                    <Button
                      onClick={removeCoupon}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      onClick={applyCoupon}
                      variant="outline"
                      disabled={!couponCode.trim()}
                    >
                      Apply
                    </Button>
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground">
                  Try: SAVE10, FLAT50, WELCOME20
                </div>
              </div>

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span className="font-medium">
                    {deliveryFee === 0 ? (
                      <span className="text-primary">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount</span>
                    <span className="font-medium">-₹{discount}</span>
                  </div>
                )}
              </div>

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">₹{total}</span>
              </div>

              {subtotal < 500 && (
                <div className="bg-warning/10 text-warning-foreground p-3 rounded-lg text-sm">
                  Add ₹{500 - subtotal} more for free delivery!
                </div>
              )}

              <Button
                onClick={proceedToPayment}
                className="w-full bg-gradient-primary hover:bg-primary-hover text-primary-foreground shadow-button"
                size="lg"
              >
                Proceed to Payment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}