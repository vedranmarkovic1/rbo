-- Креирање табеле за регистар цивилни�� особа
DROP TABLE IF EXISTS persons_registry CASCADE;

CREATE TABLE persons_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    middle_name VARCHAR(255),
    id_card_number VARCHAR(50),
    gender VARCHAR(10) CHECK (gender IN ('мушки', 'женски')),
    date_of_birth DATE,
    place_of_birth VARCHAR(255),
    citizenship VARCHAR(100),
    address VARCHAR(500),
    city VARCHAR(100),
    postal_code VARCHAR(20),
    phone VARCHAR(50),
    email VARCHAR(255),
    document_number VARCHAR(100),
    document_issue_date DATE,
    document_issue_place VARCHAR(255),
    document_expiry_date DATE,
    photo_url TEXT,
    occupation VARCHAR(255),
    education TEXT,
    marital_status VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Креирај индексе за бржу претрагу
CREATE INDEX idx_persons_registry_name ON persons_registry(first_name, last_name);
CREATE INDEX idx_persons_registry_id_card ON persons_registry(id_card_number);
CREATE INDEX idx_persons_registry_document ON persons_registry(document_number);
CREATE INDEX idx_persons_registry_city ON persons_registry(city);

-- Креирај тригер за ажурирање updated_at поља
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_persons_registry_updated_at 
    BEFORE UPDATE ON persons_registry 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Додај неколико примера особа за тестирање
INSERT INTO persons_registry (
    first_name, last_name, middle_name, id_card_number, gender, 
    date_of_birth, place_of_birth, citizenship, address, city, postal_code,
    phone, email, document_number, document_issue_date, document_issue_place, 
    document_expiry_date, occupation, education, marital_status
) VALUES
('Марко', 'Петровић', 'Милан', '1234567890123', 'мушки', '1985-03-15', 'Београд', 'Српско', 
 'Кнеза Милоша 15', 'Београд', '11000', '+381 11 123 4567', 'marko.petrovic@email.com', 
 '123456789', '2018-05-20', 'ПУ Београд', '2028-05-20', 'Програмер', 'Факултет техничких наука', 'ожењен'),

('Ана', 'Николић', 'Петар', '2345678901234', 'женски', '1990-07-22', 'Нови Сад', 'Српско',
 'Булевар ослобођења 25', 'Нови Сад', '21000', '+381 21 987 6543', 'ana.nikolic@email.com',
 '987654321', '2019-03-15', 'ПУ Нови Сад', '2029-03-15', 'Лекар', 'Медицински факултет', 'неудата'),

('Милош', 'Јовановић', 'Драган', '3456789012345', 'мушки', '1982-11-08', 'Ниш', 'Српско',
 'Немањина 8', 'Ниш', '18000', '+381 18 555 1234', 'milos.jovanovic@email.com',
 '456789123', '2020-01-10', 'ПУ Ниш', '2030-01-10', 'Адвокат', 'Правни факултет', 'разведен'),

('Јелена', 'Стојановић', 'Александар', '4567890123456', 'женски', '1988-12-03', 'Крагујевац', 'Српско',
 'Светозара Марковића 12', 'Крагујевац', '34000', '+381 34 222 333', 'jelena.stojanovic@email.com',
 '789123456', '2021-06-25', 'ПУ Крагујевац', '2031-06-25', 'Наставник', 'Филолошки факултет', 'удата'),

('Петар', 'Миловановић', 'Никола', '5678901234567', 'мушки', '1975-09-18', 'Суботица', 'Српско',
 'Матије Корвина 33', 'Суботица', '24000', '+381 24 444 555', 'petar.milovanovic@email.com',
 '321654987', '2017-11-12', 'ПУ Суботица', '2027-11-12', 'Инжењер', 'Технички факултет', 'ожењен');

-- Провери да ли је табела успешно креирана
SELECT 'Табела persons_registry је успешно креирана!' as status;
SELECT COUNT(*) as broj_osoba FROM persons_registry;
