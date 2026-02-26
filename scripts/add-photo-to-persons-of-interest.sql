-- Додај поље за слику у табелу особа од интереса
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Додај поље за датум рођења
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS date_of_birth DATE;

-- Додај поље за телефон
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS phone VARCHAR(50);

-- Додај поље за email
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS email VARCHAR(255);

-- Додај поље за разлог интересовања
ALTER TABLE persons_of_interest 
ADD COLUMN IF NOT EXISTS reason_for_interest TEXT;

-- Ажурирај неколико постојећих записа са примерима
UPDATE persons_of_interest 
SET 
  photo_url = '/placeholder.svg?height=400&width=300',
  date_of_birth = '1985-03-15',
  phone = '+381 64 123 4567',
  email = 'marko.petrovic@example.com',
  reason_for_interest = 'Сумња на повезаност са организованим криминалом'
WHERE full_name = 'Марко Петровић';

UPDATE persons_of_interest 
SET 
  photo_url = '/placeholder.svg?height=400&width=300',
  date_of_birth = '1978-11-22',
  phone = '+381 65 987 6543',
  email = 'ana.jovanovic@example.com',
  reason_for_interest = 'Могућа веза са међународним трговином дрогом'
WHERE full_name = 'Ана Јовановић';
