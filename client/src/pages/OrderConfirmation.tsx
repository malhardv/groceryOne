import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, User, MapPin } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, orderAssignments } = useStore();
  const [timeRemaining, setTimeRemaining] = useState(0);

  const order = orders.find(o => o.id === orderId);
  const assignment = orderAssignments[orderId!];

  useEffect(() => {
    if (!order) {
      navigate('/');
      return;
    }

    if (!assignment) {
      // Assignment not found, redirect to home
      navigate('/');
      return;
    }

    if (assignment.assigned || order.deliveryPartner) {
      setTimeRemaining(0);
      return;
    }

    // Calculate remaining time until assignment
    const now = Date.now();
    const remaining = Math.max(0, Math.ceil((assignment.assignmentTime - now) / 1000));
    setTimeRemaining(remaining);

    if (remaining > 0) {
      // Countdown timer
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          const newTime = Math.max(0, prev - 1);
          if (newTime === 0) {
            clearInterval(timer);
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [order, orderId, assignment, navigate]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDeliveryTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="text-muted-foreground">Order not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Success Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center animate-bounce-in">
            <CheckCircle className="w-10 h-10 text-primary-foreground" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-foreground">Order Placed Successfully!</h1>
        <p className="text-muted-foreground">Thank you for your order. Your groceries are being prepared.</p>
      </div>

      {/* Order Details */}
      <Card className="bg-gradient-card border-0 shadow-card">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <span>Order Details</span>
            <Badge className="bg-primary text-primary-foreground">
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Order ID</p>
              <p className="font-mono font-medium">{order.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="font-bold text-primary text-xl">₹{order.finalAmount}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h4 className="font-medium text-foreground">Items Ordered:</h4>
            {order.items.map((item) => (
              <div key={item.product.id} className="flex justify-between items-center py-2">
                <div className="flex items-center gap-3">
                  <img 
                    src={item.product.image} 
                    alt={item.product.name}
                    className="w-10 h-10 object-cover rounded"
                  />
                  <div>
                    <p className="font-medium text-sm">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">{item.product.unit}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm">₹{item.product.price} × {item.quantity}</p>
                  <p className="font-medium">₹{item.product.price * item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Delivery Status */}
      <Card className="bg-gradient-card border-0 shadow-card">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Delivery Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!order.deliveryPartner ? (
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2 text-warning">
                <Clock className="w-5 h-5 animate-spin" />
                <span className="font-medium">
                  {timeRemaining > 0 ? 'Finding delivery partner...' : 'Assigning delivery partner...'}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                {timeRemaining > 0 
                  ? 'Searching for the best available delivery partner' 
                  : 'All partners are currently busy. Waiting for availability...'}
              </div>
              {timeRemaining > 0 && (
                <>
                  <div className="text-lg font-mono font-bold text-primary">
                    {formatTime(timeRemaining)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Assignment will start in above time
                  </div>
                </>
              )}
              {timeRemaining === 0 && (
                <div className="text-sm text-warning font-medium">
                  Waiting for a delivery partner to become available...
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 animate-slide-up">
              <div className="text-center">
                <div className="text-primary font-medium text-lg mb-2">
                  🎉 Delivery Partner Assigned!
                </div>
              </div>
              
              <div className="flex items-center gap-4 p-4 bg-primary/10 rounded-lg">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">{order.deliveryPartner.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    ⭐ {order.deliveryPartner.rating} rating
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-primary">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">
                  Estimated delivery: {order.estimatedDelivery ? formatDeliveryTime(order.estimatedDelivery) : 'Calculating...'}
                </span>
              </div>

              {assignment?.delayedDueToAvailability && (
                <div className="bg-warning/10 text-warning-foreground p-3 rounded-lg text-sm text-center mb-2">
                  ⚠️ Assignment was delayed as all partners were busy. Thanks for your patience!
                </div>
              )}
              
              <div className="bg-accent/10 text-accent-foreground p-3 rounded-lg text-sm text-center">
                📱 You'll receive SMS updates about your delivery
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          onClick={() => navigate('/orders')}
          className="flex-1 bg-gradient-primary hover:bg-primary-hover text-primary-foreground shadow-button"
        >
          Track Order
        </Button>
        <Button
          onClick={() => navigate('/')}
          variant="outline"
          className="flex-1"
        >
          Continue Shopping
        </Button>
      </div>
    </div>
  );
}