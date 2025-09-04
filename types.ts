

export type OrderItem = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  size: string;
};

// --- Self-defined Json type for Supabase ---
// This prevents type errors with JSONB columns.

// --- Database Schema Definition ---
// This is structured like the auto-generated types from Supabase CLI
// to ensure type safety and break circular dependencies.
export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          name: string;
          description: string;
          price: number;
          category: string;
          sizes: string[];
          images: string[];
          createdAt: string;
        };
        Insert: {
          id: string;
          name: string;
          description: string;
          price: number;
          category: string;
          sizes: string[];
          images: string[];
          createdAt?: string;
        };
        // FIX: The Supabase client's generic type inference was failing globally,
        // causing method parameters to be inferred as `never`. This is often due to
        // issues in the schema definition, such as circular type references.
        // By defining `Update` as an explicit `Partial` of `Row`, we avoid
        // circular references and restore correct type inference.
        Update: {
          id?: string;
          name?: string;
          description?: string;
          price?: number;
          category?: string;
          sizes?: string[];
          images?: string[];
          createdAt?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          image: string;
          createdAt: string;
        };
        Insert: {
          id: string;
          name: string;
          image: string;
          createdAt?: string;
        };
        // FIX: The Supabase client's generic type inference was failing globally.
        // By defining `Update` as an explicit `Partial` of `Row`, we avoid
        // circular references and restore correct type inference.
        Update: {
          id?: string;
          name?: string;
          image?: string;
          createdAt?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          customerName: string;
          customerEmail: string;
          customerAddress: string;
          customerPhone: string;
          // FIX: Replaced recursive `Json` type with `any` to prevent Supabase client from inferring CUD operation parameters as `never`.
          items: any;
          totalAmount: number;
          status: 'Pending' | 'Dispatched' | 'Completed' | 'Cancelled';
          paymentMethod: 'Cash on Delivery' | 'Card';
          createdAt: string;
        };
        Insert: {
          id: string;
          customerName: string;
          customerEmail: string;
          customerAddress: string;
          customerPhone: string;
          // FIX: Replaced recursive `Json` type with `any` to prevent Supabase client from inferring CUD operation parameters as `never`.
          items: any;
          totalAmount: number;
          status: 'Pending' | 'Dispatched' | 'Completed' | 'Cancelled';
          paymentMethod: 'Cash on Delivery' | 'Card';
          createdAt?: string;
        };
        // FIX: The Supabase client's generic type inference was failing globally.
        // By defining `Update` as an explicit `Partial` of `Row`, we avoid
        // circular references and restore correct type inference.
        Update: {
          id?: string;
          customerName?: string;
          customerEmail?: string;
          customerAddress?: string;
          customerPhone?: string;
          // FIX: Replaced recursive `Json` type with `any` to prevent Supabase client from inferring CUD operation parameters as `never`.
          items?: any;
          totalAmount?: number;
          status?: 'Pending' | 'Dispatched' | 'Completed' | 'Cancelled';
          paymentMethod?: 'Cash on Delivery' | 'Card';
          createdAt?: string;
        };
      };
      out_of_reach_attempts: {
        Row: {
          id: string;
          address: string;
          // FIX: Replaced recursive `Json` type with `any` to prevent Supabase client from inferring CUD operation parameters as `never`.
          locationDetails: any;
          createdAt: string;
        };
        Insert: {
          id?: string;
          address: string;
          // FIX: Replaced recursive `Json` type with `any` to prevent Supabase client from inferring CUD operation parameters as `never`.
          locationDetails: any;
          createdAt?: string;
        };
        // FIX: The Supabase client's generic type inference was failing globally.
        // By defining `Update` as an explicit `Partial` of `Row`, we avoid
        // circular references and restore correct type inference.
        Update: {
          id?: string;
          address?: string;
          // FIX: Replaced recursive `Json` type with `any` to prevent Supabase client from inferring CUD operation parameters as `never`.
          locationDetails?: any;
          createdAt?: string;
        };
      };
    };
    Views: {
      // FIX: Treat the database function as a view to fetch data via a standard GET
      // request, bypassing the problematic RPC call entirely.
      get_daily_sales_utc: {
        Row: {
          utc_date: string;
          sales: number;
        };
      };
    };
    Functions: {
      [_ in never]: never;
    };
  };
}


// --- Application-Level Type Aliases ---
export type Product = Database['public']['Tables']['products']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type OutOfReachAttempt = Database['public']['Tables']['out_of_reach_attempts']['Row'];


// Redefine types to be more specific than the DB schema for app-level safety
type DbOrder = Database['public']['Tables']['orders']['Row'];
export type Order = Omit<DbOrder, 'items'> & { items: OrderItem[] };


// --- Data Manipulation Types ---
export type ProductCreationData = Omit<Database['public']['Tables']['products']['Insert'], 'id' | 'createdAt'>;
export type ProductUpdate = Database['public']['Tables']['products']['Update'];

export type CategoryCreationData = Omit<Database['public']['Tables']['categories']['Insert'], 'id' | 'createdAt'>;
export type CategoryUpdate = Database['public']['Tables']['categories']['Update'];

export type OrderCreationData = Omit<Database['public']['Tables']['orders']['Insert'], 'id' | 'status' | 'createdAt'>;
export type OrderUpdate = Database['public']['Tables']['orders']['Update'];


// --- UI/Context-Specific Types ---
export type CartItem = {
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    size: string;
    image: string;
};

export type WishlistItem = {
    productId: string;
    productName: string;
    price: number;
    image: string;
};

export type Lead = {
    businessName: string;
    description: string;
    instagramHandle: string;
};
