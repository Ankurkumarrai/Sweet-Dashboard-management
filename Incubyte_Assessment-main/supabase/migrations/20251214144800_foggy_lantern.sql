/*
  # Sweet Shop Management System Schema

  1. New Tables
    - `sweets`
      - `id` (uuid, primary key)
      - `name` (text, unique, not null)
      - `category` (text, not null)
      - `price` (decimal, not null)
      - `quantity` (integer, not null)
      - `description` (text)
      - `image_url` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
      - `created_by` (uuid, foreign key to auth.users)

    - `purchases`
      - `id` (uuid, primary key)
      - `sweet_id` (uuid, foreign key to sweets)
      - `user_id` (uuid, foreign key to auth.users)
      - `quantity` (integer, not null)
      - `total_price` (decimal, not null)
      - `created_at` (timestamp)

    - `user_profiles`
      - `id` (uuid, primary key, foreign key to auth.users)
      - `full_name` (text)
      - `role` (text, default 'customer')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
    - Add admin-only policies for certain operations
*/

-- Create sweets table
CREATE TABLE IF NOT EXISTS sweets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  category text NOT NULL,
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  description text,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Create purchases table
CREATE TABLE IF NOT EXISTS purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sweet_id uuid NOT NULL REFERENCES sweets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity > 0),
  total_price decimal(10,2) NOT NULL CHECK (total_price >= 0),
  created_at timestamptz DEFAULT now()
);

-- Create user profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  role text DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sweets ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Sweets policies
CREATE POLICY "Everyone can view sweets"
  ON sweets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert sweets"
  ON sweets FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update sweets"
  ON sweets FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete sweets"
  ON sweets FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Purchases policies
CREATE POLICY "Users can view their purchases"
  ON purchases FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their purchases"
  ON purchases FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- User profiles policies
CREATE POLICY "Users can view their profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update their profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can insert their profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Function to automatically create user profile
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    CASE 
      WHEN NEW.email = 'admin@sweetshop.com' THEN 'admin'
      ELSE 'customer'
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS create_user_profile_trigger ON auth.users;
CREATE TRIGGER create_user_profile_trigger
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_sweets_updated_at
  BEFORE UPDATE ON sweets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Insert sample data
INSERT INTO sweets (name, category, price, quantity, description, image_url, created_by)
SELECT 
  'Chocolate Chip Cookies',
  'Cookies',
  2.50,
  100,
  'Delicious homemade chocolate chip cookies',
  'https://images.pexels.com/photos/230325/pexels-photo-230325.jpeg',
  (SELECT id FROM auth.users WHERE email = 'admin@sweetshop.com' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM sweets WHERE name = 'Chocolate Chip Cookies');

INSERT INTO sweets (name, category, price, quantity, description, image_url, created_by)
SELECT 
  'Strawberry Gummies',
  'Gummies',
  1.99,
  150,
  'Sweet and chewy strawberry flavored gummies',
  'https://images.pexels.com/photos/1395323/pexels-photo-1395323.jpeg',
  (SELECT id FROM auth.users WHERE email = 'admin@sweetshop.com' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM sweets WHERE name = 'Strawberry Gummies');

INSERT INTO sweets (name, category, price, quantity, description, image_url, created_by)
SELECT 
  'Dark Chocolate Bar',
  'Chocolate',
  4.99,
  75,
  'Premium dark chocolate with 70% cacao',
  'https://images.pexels.com/photos/65882/chocolate-dark-coffee-confiserie-65882.jpeg',
  (SELECT id FROM auth.users WHERE email = 'admin@sweetshop.com' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM sweets WHERE name = 'Dark Chocolate Bar');

INSERT INTO sweets (name, category, price, quantity, description, image_url, created_by)
SELECT 
  'Rainbow Lollipops',
  'Lollipops',
  0.99,
  200,
  'Colorful spiral lollipops with fruity flavors',
  'https://images.pexels.com/photos/1055270/pexels-photo-1055270.jpeg',
  (SELECT id FROM auth.users WHERE email = 'admin@sweetshop.com' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM sweets WHERE name = 'Rainbow Lollipops');