-- Креирање табеле за регистар особа
CREATE TABLE IF NOT EXISTS persons_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    middle_name TEXT,
    id_card_number TEXT,
    gender TEXT,
    date_of_birth DATE,
    place_of_birth TEXT,
    citizenship TEXT,
    address TEXT,
    city TEXT,
    postal_code TEXT,
    phone TEXT,
    email TEXT,
    document_number TEXT,
    document_issue_date DATE,
    document_issue_place TEXT,
    document_expiry_date DATE,
    photo_url TEXT,
    occupation TEXT,
    education TEXT,
    marital_status TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Додај тест особу
INSERT INTO persons_registry (first_name, last_name, gender, city) 
VALUES ('Тест', 'Особа', 'мушки', 'Београд');

-- Провери табелу
SELECT * FROM persons_registry;
