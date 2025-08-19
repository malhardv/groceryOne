import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Package } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge } from '@/components/ui/badge';
import { ProfileButton } from './ProfileButton';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const cart = useStore(state => state.cart);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const user = useStore(state => state.user);

  return (
    <div className="min-h-screen bg-gradient-card">
      {/* Header */}
      <header className="bg-background/95 backdrop-blur border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">G</span>
              </div>
              <span className="text-xl font-bold text-primary">GroceryFresh</span>
            </Link>
            
            <nav className="hidden md:flex items-center space-x-6">
              <Link 
                to="/" 
                className={`font-medium transition-colors hover:text-primary ${
                  location.pathname === '/' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                Products
              </Link>
              <Link 
                to="/orders" 
                className={`font-medium transition-colors hover:text-primary flex items-center gap-2 ${
                  location.pathname === '/orders' ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <Package className="w-4 h-4" />
                My Orders
              </Link>
            </nav>
            
            <div className="flex items-center gap-4 relative">
              <Link 
                to="/cart" 
                className="relative flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors shadow-button"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden sm:inline">Cart</span>
                {cartItemsCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-accent text-accent-foreground px-2 py-1 text-xs min-w-[20px] h-5 rounded-full flex items-center justify-center">
                    {cartItemsCount}
                  </Badge>
                )}
              </Link>
              {!user ? (
                <>
                  <Link to="/login" className="font-medium transition-colors hover:text-primary text-muted-foreground">
                    Login
                  </Link>
                  <Link to="/signup" className="font-medium transition-colors hover:text-primary text-muted-foreground">
                    Sign Up
                  </Link>
                </>
              ) : (
                <ProfileButton />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-muted mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-foreground mb-4">GroceryFresh</h3>
              <p className="text-muted-foreground text-sm">
                Fresh groceries delivered to your doorstep in minutes.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Products</Link></li>
                <li><Link to="/cart" className="hover:text-primary transition-colors">Cart</Link></li>
                <li><Link to="/orders" className="hover:text-primary transition-colors">Orders</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Contact Info</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>📞 +91-9876543210</p>
                <p>📧 support@groceryfresh.com</p>
                <p>🕒 24/7 Delivery</p>
              </div>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-4 text-center text-sm text-muted-foreground">
            © 2024 GroceryFresh. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}