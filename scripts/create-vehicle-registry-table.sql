-- Create vehicle registry table
CREATE TABLE IF NOT EXISTS vehicle_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_number VARCHAR(10) UNIQUE NOT NULL,
    license_plate VARCHAR(20) NOT NULL,
    make_model VARCHAR(100),
    color VARCHAR(50),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    is_wanted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster searches
CREATE INDEX IF NOT EXISTS idx_vehicle_license_plate ON vehicle_registry(license_plate);
CREATE INDEX IF NOT EXISTS idx_vehicle_serial_number ON vehicle_registry(serial_number);
CREATE INDEX IF NOT EXISTS idx_vehicle_status ON vehicle_registry(status);
CREATE INDEX IF NOT EXISTS idx_vehicle_wanted ON vehicle_registry(is_wanted);

-- Create function to auto-generate serial numbers
CREATE OR REPLACE FUNCTION generate_vehicle_serial_number()
RETURNS VARCHAR(10) AS $$
DECLARE
    next_number INTEGER;
    serial_num VARCHAR(10);
BEGIN
    -- Get the next number in sequence
    SELECT COALESCE(MAX(CAST(SUBSTRING(serial_number FROM 1 FOR 3) AS INTEGER)), 0) + 1
    INTO next_number
    FROM vehicle_registry
    WHERE serial_number ~ '^[0-9]{3}$';
    
    -- Format as 3-digit number with leading zeros
    serial_num := LPAD(next_number::TEXT, 3, '0');
    
    RETURN serial_num;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_vehicle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_vehicle_updated_at
    BEFORE UPDATE ON vehicle_registry
    FOR EACH ROW
    EXECUTE FUNCTION update_vehicle_updated_at();

-- Insert some sample data
INSERT INTO vehicle_registry (serial_number, license_plate, make_model, color, notes, status, is_wanted) VALUES
('001', 'BG-123-AB', 'Volkswagen Golf', 'Црна', 'Службено возило - Оперативно одељење', 'active', false),
('002', 'NS-456-CD', 'BMW X5', 'Бела', 'Возило начелника', 'active', false),
('003', 'NI-789-EF', 'Audi A4', 'Сива', 'Возило за теренски рад', 'active', false),
('004', 'KG-321-GH', 'Mercedes Sprinter', 'Плава', 'Транспортно возило', 'active', false),
('005', 'SU-654-IJ', 'Toyota Hilux', 'Зелена', 'Теренско возило - специјалне јединице', 'active', true);
