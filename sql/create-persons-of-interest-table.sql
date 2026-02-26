-- Проверавамо да ли табела persons_of_interest постоји
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'persons_of_interest') THEN
    -- Креирамо табелу за особе од интереса
    CREATE TABLE persons_of_interest (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      full_name VARCHAR(255) NOT NULL,
      address VARCHAR(255) NOT NULL,
      city VARCHAR(100) NOT NULL,
      country VARCHAR(100) NOT NULL,
      occupation VARCHAR(255),
      has_record BOOLEAN DEFAULT FALSE,
      has_warrant BOOLEAN DEFAULT FALSE,
      social_accounts TEXT,
      notes TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  END IF;
END $$;
