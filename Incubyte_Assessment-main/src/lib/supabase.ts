import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Sweet = {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  description?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
};

export type Purchase = {
  id: string;
  sweet_id: string;
  user_id: string;
  quantity: number;
  total_price: number;
  created_at: string;
};

export type UserProfile = {
  id: string;
  full_name?: string;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
};

export type CreateSweetData = Omit<Sweet, 'id' | 'created_at' | 'updated_at' | 'created_by'>;
export type UpdateSweetData = Partial<CreateSweetData>;