-- Додајемо колону id_card_number у табелу users ако не постоји
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM information_schema.columns 
                WHERE table_name = 'users' AND column_name = 'id_card_number') THEN
    ALTER TABLE users ADD COLUMN id_card_number VARCHAR(20);
  END IF;
END $$;

-- Ажурирамо администраторски налог
UPDATE users 
SET 
  id_card_number = '2024-296',
  rank = 'ИЗВРШНИ НАЧЕЛНИК РЕСОРА',
  is_admin = true
WHERE username = 'vedran.markovic' OR email = 'vedran.markovic@rbo.gov.rs';

-- Додајемо администраторски налог ако не постоји
INSERT INTO users (id, id_card_number, name, rank, email, is_admin, created_at, updated_at)
SELECT 
  uuid_generate_v4(),
  '2024-296',
  'Ведран Марковић',
  'ИЗВРШНИ НАЧЕЛНИК РЕСОРА',
  'vedran.markovic@rbo.gov.rs',
  true,
  NOW(),
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE id_card_number = '2024-296' OR email = 'vedran.markovic@rbo.gov.rs'
);
