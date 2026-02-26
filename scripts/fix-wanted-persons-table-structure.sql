-- Fix wanted_persons table structure
ALTER TABLE wanted_persons 
DROP COLUMN IF EXISTS name,
ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS place_of_birth VARCHAR(200),
ADD COLUMN IF NOT EXISTS nationality VARCHAR(100) DEFAULT 'Српска',
ADD COLUMN IF NOT EXISTS height INTEGER,
ADD COLUMN IF NOT EXISTS weight INTEGER,
ADD COLUMN IF NOT EXISTS eye_color VARCHAR(50),
ADD COLUMN IF NOT EXISTS hair_color VARCHAR(50),
ADD COLUMN IF NOT EXISTS distinguishing_marks TEXT,
ADD COLUMN IF NOT EXISTS wanted_for TEXT NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS last_known_location TEXT,
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS contact_info TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active',
ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS reward_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS case_number TEXT,
ADD COLUMN IF NOT EXISTS issuing_authority TEXT DEFAULT 'Ресор за безбедносне операције',
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Update existing records to have default values
UPDATE wanted_persons 
SET danger_level = 'medium' 
WHERE danger_level IS NULL;

UPDATE wanted_persons 
SET status = 'active' 
WHERE status IS NULL;

-- Add constraints
ALTER TABLE wanted_persons 
ADD CONSTRAINT check_danger_level 
CHECK (danger_level IN ('low', 'medium', 'high', 'extreme'));

ALTER TABLE wanted_persons 
ADD CONSTRAINT check_status 
CHECK (status IN ('active', 'captured', 'inactive'));

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_wanted_persons_updated_at ON wanted_persons;
CREATE TRIGGER update_wanted_persons_updated_at
    BEFORE UPDATE ON wanted_persons
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Ажурирај постојеће записе да имају created_at и updated_at ако их немају
UPDATE wanted_persons 
SET created_at = NOW(), updated_at = NOW() 
WHERE created_at IS NULL OR updated_at IS NULL;

-- Додај индексе за брже претраге
CREATE INDEX IF NOT EXISTS idx_wanted_persons_status ON wanted_persons(status);
CREATE INDEX IF NOT EXISTS idx_wanted_persons_danger_level ON wanted_persons(danger_level);
CREATE INDEX IF NOT EXISTS idx_wanted_persons_name ON wanted_persons(first_name, last_name);
