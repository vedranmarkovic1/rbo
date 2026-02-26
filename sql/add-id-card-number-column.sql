-- Додајемо колону id_card_number у табелу users
ALTER TABLE users ADD COLUMN IF NOT EXISTS id_card_number VARCHAR(50);

-- Ажурирамо администраторски ����алог
UPDATE users 
SET 
  id_card_number = '2024-296',
  is_admin = true
WHERE username = 'vedran.markovic' OR email LIKE '%vedran.markovic%';

-- Додајемо још неколико тестних корисника
INSERT INTO users (name, email, rank, is_admin, id_card_number)
VALUES 
  ('Марко Петровић', 'marko.petrovic@rbo.gov.rs', 'КОМАНДАНТ ОДЕЉЕЊА', false, '2024-123'),
  ('Јована Николић', 'jovana.nikolic@rbo.gov.rs', 'ТЕРЕНСКИ ОПЕРАТИВНИ СЛУЖБЕНИК', false, '2024-124'),
  ('Никола Јовановић', 'nikola.jovanovic@rbo.gov.rs', 'ОПЕРАТИВНИ КОМАНДАНТ', false, '2024-125')
ON CONFLICT (email) DO NOTHING;
