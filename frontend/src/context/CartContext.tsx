import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stock: number;
}

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  rating: number;
}

export interface ShippingAddress {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

interface CartContextType {
  cartItems: CartItem[];
  wishlistItems: WishlistItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  couponCode: string;
  couponDiscount: number;
  addToCart: (item: CartItem, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (productId: string) => void;
  saveShippingAddress: (address: ShippingAddress) => void;
  savePaymentMethod: (method: string) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [shippingAddress, setShippingAddressState] = useState<ShippingAddress>({
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });
  const [paymentMethod, setPaymentMethodState] = useState<string>('Stripe');
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponDiscount, setCouponDiscount] = useState<number>(0);

  useEffect(() => {
    const items = localStorage.getItem('cartItems');
    if (items) setCartItems(JSON.parse(items));

    const wish = localStorage.getItem('wishlistItems');
    if (wish) setWishlistItems(JSON.parse(wish));

    const address = localStorage.getItem('shippingAddress');
    if (address) setShippingAddressState(JSON.parse(address));

    const payment = localStorage.getItem('paymentMethod');
    if (payment) setPaymentMethodState(payment);

    const coupon = localStorage.getItem('couponCode');
    const discount = localStorage.getItem('couponDiscount');
    if (coupon) setCouponCode(coupon);
    if (discount) setCouponDiscount(Number(discount));
  }, []);

  const addToCart = (item: CartItem, quantity: number) => {
    setCartItems((prevItems) => {
      const existItem = prevItems.find((x) => x.productId === item.productId);
      let updated;
      if (existItem) {
        updated = prevItems.map((x) =>
          x.productId === item.productId
            ? { ...x, quantity: Math.min(x.stock, x.quantity + quantity) }
            : x
        );
      } else {
        updated = [...prevItems, { ...item, quantity: Math.min(item.stock, quantity) }];
      }
      localStorage.setItem('cartItems', JSON.stringify(updated));
      return updated;
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prevItems) => {
      const updated = prevItems.filter((x) => x.productId !== productId);
      localStorage.setItem('cartItems', JSON.stringify(updated));
      return updated;
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setCartItems((prevItems) => {
      const updated = prevItems.map((x) =>
        x.productId === productId ? { ...x, quantity } : x
      );
      localStorage.setItem('cartItems', JSON.stringify(updated));
      return updated;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems');
  };

  const addToWishlist = (item: WishlistItem) => {
    setWishlistItems((prev) => {
      const exists = prev.find((x) => x.id === item.id);
      if (exists) return prev;
      const updated = [...prev, item];
      localStorage.setItem('wishlistItems', JSON.stringify(updated));
      return updated;
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistItems((prev) => {
      const updated = prev.filter((x) => x.id !== productId);
      localStorage.setItem('wishlistItems', JSON.stringify(updated));
      return updated;
    });
  };

  const saveShippingAddress = (address: ShippingAddress) => {
    setShippingAddressState(address);
    localStorage.setItem('shippingAddress', JSON.stringify(address));
  };

  const savePaymentMethod = (method: string) => {
    setPaymentMethodState(method);
    localStorage.setItem('paymentMethod', method);
  };

  const applyCoupon = (code: string): boolean => {
    const uppercaseCode = code.toUpperCase().trim();
    let discount = 0;
    let isValid = false;

    if (uppercaseCode === 'SAVE10') {
      discount = 0.1;
      isValid = true;
    } else if (uppercaseCode === 'WELCOME20') {
      discount = 0.2;
      isValid = true;
    } else if (uppercaseCode === 'FREESHIP50') {
      discount = 0.05;
      isValid = true;
    }

    if (isValid) {
      setCouponCode(uppercaseCode);
      setCouponDiscount(discount);
      localStorage.setItem('couponCode', uppercaseCode);
      localStorage.setItem('couponDiscount', String(discount));
    }
    return isValid;
  };

  const removeCoupon = () => {
    setCouponCode('');
    setCouponDiscount(0);
    localStorage.removeItem('couponCode');
    localStorage.removeItem('couponDiscount');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlistItems,
        shippingAddress,
        paymentMethod,
        couponCode,
        couponDiscount,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        addToWishlist,
        removeFromWishlist,
        saveShippingAddress,
        savePaymentMethod,
        applyCoupon,
        removeCoupon
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
