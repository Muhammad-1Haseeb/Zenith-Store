
import React, { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { get, set, CACHE_KEYS } from '../services/idbService';
import { CartItem, WishlistItem, Product } from '../types';
import toast from 'react-hot-toast';

interface CartContextType {
  cart: CartItem[];
  wishlist: WishlistItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  moveFromWishlistToCart: (item: WishlistItem, size: string) => void;
}

export const CartContext = createContext<CartContextType>({} as CartContextType);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const cartData = await get<CartItem[]>(CACHE_KEYS.CART);
      const wishlistData = await get<WishlistItem[]>(CACHE_KEYS.WISHLIST);
      if (cartData) setCart(cartData);
      if (wishlistData) setWishlist(wishlistData);
    };
    loadData();
  }, []);

  useEffect(() => {
    set(CACHE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    set(CACHE_KEYS.WISHLIST, wishlist);
  }, [wishlist]);

  const addToCart = useCallback((newItem: CartItem) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(
        item => item.productId === newItem.productId && item.size === newItem.size
      );
      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity += newItem.quantity;
        return updatedCart;
      }
      return [...prevCart, newItem];
    });
    toast.success(`${newItem.productName} added to cart!`);
  }, []);

  const removeFromCart = useCallback((productId: string, size: string) => {
    setCart(prevCart => prevCart.filter(item => !(item.productId === productId && item.size === size)));
  }, []);

  const updateQuantity = useCallback((productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.productId === productId && item.size === size ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const addToWishlist = useCallback((newItem: WishlistItem) => {
    const itemExists = wishlist.some(item => item.productId === newItem.productId);

    if (itemExists) {
        setWishlist(prev => prev.filter(item => item.productId !== newItem.productId));
        toast.success(`${newItem.productName} removed from wishlist.`);
    } else {
        setWishlist(prev => [...prev, newItem]);
        toast.success(`${newItem.productName} added to wishlist!`);
    }
  }, [wishlist]);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist(prevWishlist => prevWishlist.filter(item => item.productId !== productId));
  }, []);

  const isInWishlist = useCallback((productId: string) => {
    return wishlist.some(item => item.productId === productId);
  }, [wishlist]);

  const moveFromWishlistToCart = useCallback((item: WishlistItem, size: string) => {
      addToCart({
        ...item,
        size,
        quantity: 1,
      });
      removeFromWishlist(item.productId);
      toast.success(`${item.productName} moved to cart!`);
  }, [addToCart, removeFromWishlist]);

  const contextValue = useMemo(() => ({
    cart,
    wishlist,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    moveFromWishlistToCart
  }), [
    cart,
    wishlist,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    moveFromWishlistToCart
  ]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
