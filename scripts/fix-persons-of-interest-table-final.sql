-- Брисање постојеће табеле ако постоји
DROP TABLE IF EXISTS persons_of_interest;

-- Креирање нове табеле особа од интереса
CREATE TABLE persons_of_interest (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(100) DEFAULT 'Србија',
    occupation VARCHAR(255),
    has_record BOOLEAN DEFAULT FALSE,
    has_warrant BOOLEAN DEFAULT FALSE,
    social_accounts TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Креирање индекса за бржу претрагу
CREATE INDEX idx_persons_of_interest_full_name ON persons_of_interest(full_name);
CREATE INDEX idx_persons_of_interest_city ON persons_of_interest(city);
CREATE INDEX idx_persons_of_interest_has_record ON persons_of_interest(has_record);
CREATE INDEX idx_persons_of_interest_has_warrant ON persons_of_interest(has_warrant);
CREATE INDEX idx_persons_of_interest_created_at ON persons_of_interest(created_at);

-- Додавање неколико тест записа
INSERT INTO persons_of_interest (
    full_name, 
    address, 
    city, 
    country, 
    occupation, 
    has_record, 
    has_warrant, 
    social_accounts, 
    notes
) VALUES 
(
    'Марко Петровић',
    'Кнеза Милоша 15',
    'Београд',
    'Србија',
    'Програмер',
    false,
    false,
    'Facebook: marko.petrovic, Instagram: @marko_p',
    'Особа од интереса због сумњивих активности на интернету.'
),
(
    'Ана Николић',
    'Булевар Ослобођења 23',
    'Нови Сад',
    'Србија',
    'Новинар',
    true,
    false,
    'Twitter: @ana_nikolic, LinkedIn: ana-nikolic',
    'Има досије због учешћа у протестима. Потребно праћење.'
),
(
    'Петар Јовановић',
    'Главна улица 7',
    'Ниш',
    'Србија',
    'Трговац',
    true,
    true,
    '',
    'Активна потерница за превару. Опасан појединац.'
);
