import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Wallet, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

export default function Payment() {
  const navigate = useNavigate();
  const { createOrder, clearCart, token } = useStore();
  const { toast } = useToast();
  
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  useEffect(() => {
    const details = sessionStorage.getItem('orderDetails');
    if (!details) {
      navigate('/cart');
      return;
    }
    setOrderDetails(JSON.parse(details));
  }, [navigate]);

  const handlePayment = async () => {
    if (!orderDetails) return;
    
    setIsProcessing(true);
    
    try {
      const orderData = {
        products: orderDetails.items,
        totalPrice: orderDetails.total,
      };

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      };

      const res = await axios.post('http://localhost:5000/api/v1/orders', orderData, config);
      const orderId = res.data.data._id;

      // This will now just update the local state, not create a new order
      createOrder(
        orderDetails.items,
        orderDetails.total,
        orderDetails.discount
      );
      
      clearCart();
      sessionStorage.removeItem('orderDetails');
      
      toast({
        title: "Payment successful!",
        description: "Your order has been placed successfully.",
      });
      
      navigate(`/order-confirmation/${orderId}`);
    } catch (error) {
      console.error("Order placement failed:", error);
      toast({
        title: "Order Failed",
        description: "There was a problem placing your order.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!orderDetails) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="text-muted-foreground">Loading payment details...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          onClick={() => navigate('/cart')}
          variant="ghost"
          size="sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Cart
        </Button>
        <h1 className="text-3xl font-bold text-foreground">Payment</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Payment Methods */}
          <Card className="bg-gradient-card border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-foreground">Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="card" id="card" />
                  <CreditCard className="w-5 h-5 text-primary" />
                  <Label htmlFor="card" className="flex-1 cursor-pointer">Credit/Debit Card</Label>
                </div>
                <div className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="upi" id="upi" />
                  <Smartphone className="w-5 h-5 text-primary" />
                  <Label htmlFor="upi" className="flex-1 cursor-pointer">UPI Payment</Label>
                </div>
                <div className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="wallet" id="wallet" />
                  <Wallet className="w-5 h-5 text-primary" />
                  <Label htmlFor="wallet" className="flex-1 cursor-pointer">Digital Wallet</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Card Details */}
          {paymentMethod === 'card' && (
            <Card className="bg-gradient-card border-0 shadow-card">
              <CardHeader>
                <CardTitle className="text-foreground">Card Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails(prev => ({ ...prev, number: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="cardName">Cardholder Name</Label>
                  <Input
                    id="cardName"
                    placeholder="John Doe"
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* UPI Payment */}
          {paymentMethod === 'upi' && (
            <Card className="bg-gradient-card border-0 shadow-card">
              <CardHeader>
                <CardTitle className="text-foreground">UPI Payment</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    placeholder="user@paytm"
                    className="mt-2"
                  />
                </div>
                <div className="mt-4 p-4 bg-primary/10 rounded-lg">
                  <p className="text-sm text-primary">
                    💡 You can also scan QR code from your UPI app
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Wallet Payment */}
          {paymentMethod === 'wallet' && (
            <Card className="bg-gradient-card border-0 shadow-card">
              <CardHeader>
                <CardTitle className="text-foreground">Choose Wallet</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {['Paytm', 'PhonePe', 'Google Pay', 'Amazon Pay'].map((wallet) => (
                    <div key={wallet} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer text-center">
                      <div className="font-medium">{wallet}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="bg-gradient-card border-0 shadow-card sticky top-24">
            <CardHeader>
              <CardTitle className="text-foreground">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {orderDetails.items.map((item: any) => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="font-medium">₹{item.product.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{orderDetails.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span className="font-medium">
                    {orderDetails.deliveryFee === 0 ? (
                      <span className="text-primary">FREE</span>
                    ) : (
                      `₹${orderDetails.deliveryFee}`
                    )}
                  </span>
                </div>
                {orderDetails.discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount</span>
                    <span className="font-medium">-₹{orderDetails.discount}</span>
                  </div>
                )}
              </div>

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-primary">₹{orderDetails.total}</span>
              </div>

              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-gradient-primary hover:bg-primary-hover text-primary-foreground shadow-button"
                size="lg"
              >
                {isProcessing ? 'Processing...' : 'Pay Now'}
              </Button>

              <div className="text-xs text-muted-foreground text-center">
                🔒 Your payment information is secure and encrypted
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}