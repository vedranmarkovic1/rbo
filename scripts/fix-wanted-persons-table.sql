-- Проверавамо структуру табеле
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'wanted_persons' 
ORDER BY ordinal_position;

-- Ако табела не постоји или има проблеме, креирамо је поново
DROP TABLE IF EXISTS wanted_persons CASCADE;

CREATE TABLE wanted_persons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    nationality VARCHAR(100) DEFAULT 'Србија',
    height INTEGER,
    weight INTEGER,
    eye_color VARCHAR(50),
    hair_color VARCHAR(50),
    distinguishing_marks TEXT,
    last_known_location TEXT,
    wanted_for TEXT NOT NULL,
    danger_level VARCHAR(20) DEFAULT 'medium' CHECK (danger_level IN ('low', 'medium', 'high', 'extreme')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'captured', 'closed')),
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Креирање индекса
CREATE INDEX idx_wanted_persons_status ON wanted_persons(status);
CREATE INDEX idx_wanted_persons_danger_level ON wanted_persons(danger_level);
CREATE INDEX idx_wanted_persons_name ON wanted_persons(first_name, last_name);

-- Тестни запис
INSERT INTO wanted_persons (
    first_name, 
    last_name, 
    date_of_birth, 
    nationality, 
    height, 
    weight, 
    eye_color, 
    hair_color, 
    wanted_for, 
    danger_level, 
    status
) VALUES (
    'Тест', 
    'Особа', 
    '1990-01-01', 
    'Србија', 
    180, 
    75, 
    'Браон', 
    'Црна', 
    'Тестирање система', 
    'low', 
    'active'
);

SELECT 'Табела wanted_persons је успешно креирана и тестирана!' as message;
SELECT COUNT(*) as broj_zapisa FROM wanted_persons;
