-- Add photo_url column to persons_of_interest table
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Add status column (resolved/active)
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'inactive'));

-- Add occupation column
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS occupation TEXT;

-- Add notes column
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add priority_level column
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS priority_level VARCHAR(10) DEFAULT 'low' CHECK (priority_level IN ('low', 'medium', 'high'));

-- Create storage bucket for photos if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create policy to allow public access to photos bucket
CREATE POLICY IF NOT EXISTS "Public Access" ON storage.objects
FOR SELECT USING (bucket_id = 'photos');

-- Create policy to allow authenticated users to upload photos
CREATE POLICY IF NOT EXISTS "Authenticated users can upload photos" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'photos' AND auth.role() = 'authenticated');

-- Create policy to allow authenticated users to update photos
CREATE POLICY IF NOT EXISTS "Authenticated users can update photos" ON storage.objects
FOR UPDATE USING (bucket_id = 'photos' AND auth.role() = 'authenticated');

-- Create policy to allow authenticated users to delete photos
CREATE POLICY IF NOT EXISTS "Authenticated users can delete photos" ON storage.objects
FOR DELETE USING (bucket_id = 'photos' AND auth.role() = 'authenticated');
