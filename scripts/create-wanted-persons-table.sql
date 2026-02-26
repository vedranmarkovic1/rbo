-- Креирање табеле за тражене особе
CREATE TABLE IF NOT EXISTS wanted_persons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    nationality VARCHAR(100),
    height INTEGER,
    weight INTEGER,
    eye_color VARCHAR(50),
    hair_color VARCHAR(50),
    distinguishing_marks TEXT,
    last_known_location TEXT,
    wanted_for TEXT,
    danger_level VARCHAR(20) DEFAULT 'low' CHECK (danger_level IN ('low', 'medium', 'high', 'extreme')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'captured', 'closed')),
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Креирање индекса за бржу претрагу
CREATE INDEX IF NOT EXISTS idx_wanted_persons_status ON wanted_persons(status);
CREATE INDEX IF NOT EXISTS idx_wanted_persons_danger_level ON wanted_persons(danger_level);
CREATE INDEX IF NOT EXISTS idx_wanted_persons_created_at ON wanted_persons(created_at);

-- Додавање тестних података
INSERT INTO wanted_persons (
    first_name, 
    last_name, 
    date_of_birth, 
    nationality, 
    height, 
    weight, 
    eye_color, 
    hair_color, 
    distinguishing_marks, 
    last_known_location, 
    wanted_for, 
    danger_level, 
    status
) VALUES 
(
    'Марко', 
    'Петровић', 
    '1985-03-15', 
    'Српска', 
    180, 
    75, 
    'Браон', 
    'Црна', 
    'Ожиљак на левој руци', 
    'Београд, Нови Београд', 
    'Оружана пљачка банке', 
    'high', 
    'active'
),
(
    'Ана', 
    'Јовановић', 
    '1990-07-22', 
    'Српска', 
    165, 
    60, 
    'Плава', 
    'Плава', 
    'Тетоважа на врату', 
    'Ниш, центар', 
    'Превара и проневера', 
    'medium', 
    'active'
),
(
    'Милан', 
    'Стојановић', 
    '1978-12-03', 
    'Српска', 
    175, 
    80, 
    'Зелена', 
    'Седа', 
    'Нема посебних ознака', 
    'Крагујевац', 
    'Убиство', 
    'extreme', 
    'captured'
)
ON CONFLICT (id) DO NOTHING;

-- Провера да ли је табела креирана
SELECT 'Табела wanted_persons је успешно креирана' as message;
SELECT COUNT(*) as broj_zapisa FROM wanted_persons;
