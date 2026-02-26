-- Креирање табеле за регистар особа
CREATE TABLE IF NOT EXISTS personnel_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    middle_name VARCHAR(255),
    id_card_number VARCHAR(50) UNIQUE,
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
    job_position VARCHAR(255),
    rank VARCHAR(100),
    status VARCHAR(50) DEFAULT 'активан' CHECK (status IN ('активан', 'неактиван', 'пензионисан', 'отпуштен')),
    unit_department VARCHAR(255),
    employment_date DATE,
    education VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индекси за бржу претрагу
CREATE INDEX IF NOT EXISTS idx_personnel_registry_name ON personnel_registry(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_personnel_registry_id_card ON personnel_registry(id_card_number);
CREATE INDEX IF NOT EXISTS idx_personnel_registry_status ON personnel_registry(status);
CREATE INDEX IF NOT EXISTS idx_personnel_registry_unit ON personnel_registry(unit_department);

-- Додај неколико примера особа
INSERT INTO personnel_registry (
    first_name, last_name, middle_name, id_card_number, gender, 
    date_of_birth, place_of_birth, citizenship, address, city, postal_code,
    phone, email, document_number, job_position, rank, status, 
    unit_department, employment_date, education
) VALUES
('Марко', 'Петровић', 'Милан', 'RBO001', 'мушки', '1985-03-15', 'Београд', 'Српско', 
 'Кнеза Милоша 15', 'Београд', '11000', '+381 11 123 4567', 'marko.petrovic@rbo.rs', 
 '123456789', 'Оперативни официр', 'Мајор', 'активан', 'Оперативно одељење', 
 '2010-01-15', 'Војна академија, Мастер безбедносних студија'),
('Ана', 'Николић', 'Петар', 'RBO002', 'женски', '1990-07-22', 'Нови Сад', 'Српско',
 'Булевар ослобођења 25', 'Нови Сад', '21000', '+381 21 987 6543', 'ana.nikolic@rbo.rs',
 '987654321', 'Аналитичар', 'Капетан', 'активан', 'Аналитичко одељење',
 '2015-06-01', 'Факултет безбедности, Специјализација за криминалистику'),
('Милош', 'Јовановић', 'Драган', 'RBO003', 'мушки', '1982-11-08', 'Ниш', 'Српско',
 'Немањина 8', 'Ниш', '18000', '+381 18 555 1234', 'milos.jovanovic@rbo.rs',
 '456789123', 'Командир тима', 'Потпуковник', 'активан', 'Специјалне јединице',
 '2008-09-01', 'Војна академија, Докторат безбедносних наука'),
('Јелена', 'Стојановић', 'Милош', 'RBO004', 'женски', '1988-05-12', 'Крагујевац', 'Српско',
 'Светозара Марковића 33', 'Крагујевац', '34000', '+381 34 222 3333', 'jelena.stojanovic@rbo.rs',
 '789123456', 'Форензичар', 'Поручник', 'активан', 'Криминалистичко одељење',
 '2012-03-20', 'Правни факултет, Специјализација за форензику'),
('Петар', 'Миловановић', 'Владимир', 'RBO005', 'мушки', '1975-12-03', 'Суботица', 'Српско',
 'Матије Корвина 12', 'Суботица', '24000', '+381 24 777 8888', 'petar.milovanovic@rbo.rs',
 '321654987', 'Начелник', 'Пуковник', 'активан', 'Управа',
 '2005-01-10', 'Војна академија, Мастер менаџмента');

-- Креирај тригер за ажурирање updated_at поља
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_personnel_registry_updated_at 
    BEFORE UPDATE ON personnel_registry 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
