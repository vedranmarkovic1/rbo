-- Креирање табеле за особе од интереса ако не постоји
CREATE TABLE IF NOT EXISTS persons_of_interest (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Србија',
    occupation VARCHAR(255),
    has_record BOOLEAN DEFAULT false,
    has_warrant BOOLEAN DEFAULT false,
    social_accounts TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Додавање индекса за бржу претрагу
CREATE INDEX IF NOT EXISTS idx_persons_of_interest_full_name ON persons_of_interest(full_name);
CREATE INDEX IF NOT EXISTS idx_persons_of_interest_city ON persons_of_interest(city);
CREATE INDEX IF NOT EXISTS idx_persons_of_interest_created_at ON persons_of_interest(created_at);

-- Додавање тестних података
INSERT INTO persons_of_interest (full_name, address, city, country, occupation, has_record, has_warrant, social_accounts, notes)
VALUES 
('Марко Петровић', 'Кнеза Милоша 15', 'Београд', 'Србија', 'Програмер', false, false, '@marko_petrovic', 'Тестна особа од интереса'),
('Ана Николић', 'Булевар Ослобођења 25', 'Нови Сад', 'Србија', 'Лекар', false, true, '@ana_nikolic', 'Има активну потерницу')
ON CONFLICT (id) DO NOTHING;

-- Проверавање структуре табеле
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'persons_of_interest' 
ORDER BY ordinal_position;

-- Проверавање података
SELECT COUNT(*) as total_records FROM persons_of_interest;
