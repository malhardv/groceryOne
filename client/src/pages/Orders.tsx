import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Package, Clock, CheckCircle, User, MapPin } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function Orders() {
  const navigate = useNavigate();
  const { orders } = useStore();
  
  const sortedOrders = [...orders].sort((a, b) => b.timestamp - a.timestamp);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDeliveryTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'placed':
        return <Clock className="w-4 h-4" />;
      case 'assigned':
        return <Package className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'placed':
        return 'bg-warning text-warning-foreground';
      case 'assigned':
        return 'bg-primary text-primary-foreground';
      case 'delivered':
        return 'bg-primary text-primary-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-6">📦</div>
        <h2 className="text-2xl font-bold text-foreground mb-4">No orders yet</h2>
        <p className="text-muted-foreground mb-6">Your order history will appear here</p>
        <Button 
          onClick={() => navigate('/')}
          className="bg-gradient-primary hover:bg-primary-hover text-primary-foreground shadow-button"
        >
          Start Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-foreground">My Orders</h1>
      
      <div className="space-y-4">
        {sortedOrders.map((order) => (
          <Card key={order.id} className="bg-gradient-card border-0 shadow-card">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-foreground text-lg">
                    Order #{order.id}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Placed on {formatDate(order.timestamp)}
                  </p>
                </div>
                <Badge className={`${getStatusColor(order.status)} flex items-center gap-1`}>
                  {getStatusIcon(order.status)}
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Order Items */}
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Items ({order.items.length}):</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {order.items.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-3 py-2">
                      <img 
                        src={item.product.image} 
                        alt={item.product.name}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.product.unit} × {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">₹{item.product.price * item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Delivery Partner Info */}
              {order.deliveryPartner && (
                <>
                  <div className="flex items-center gap-4 p-3 bg-primary/10 rounded-lg">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{order.deliveryPartner.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        ⭐ {order.deliveryPartner.rating} rating
                      </p>
                    </div>
                    {order.estimatedDelivery && (
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-primary text-sm">
                          <MapPin className="w-3 h-3" />
                          <span>Est. {formatDeliveryTime(order.estimatedDelivery)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <Separator />
                </>
              )}

              {/* Order Total */}
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="text-xl font-bold text-primary">₹{order.finalAmount}</p>
                  {order.discount > 0 && (
                    <p className="text-xs text-primary">
                      (Saved ₹{order.discount} with coupon)
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  {order.status === 'placed' && (
                    <Button
                      onClick={() => navigate(`/order-confirmation/${order.id}`)}
                      variant="outline"
                      size="sm"
                    >
                      Track Order
                    </Button>
                  )}
                  <Button
                    onClick={() => navigate('/')}
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary hover:bg-primary/10"
                  >
                    Reorder Items
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}