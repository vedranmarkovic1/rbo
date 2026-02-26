-- Проверавамо да ли табела wanted_persons постоји
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'wanted_persons') THEN
    -- Креирамо табелу за тражене особе
    CREATE TABLE wanted_persons (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      date_of_birth TIMESTAMP WITH TIME ZONE,
      nationality VARCHAR(100),
      height INTEGER,
      weight INTEGER,
      eye_color VARCHAR(50),
      hair_color VARCHAR(50),
      distinguishing_marks TEXT,
      last_known_location VARCHAR(255),
      wanted_for TEXT NOT NULL,
      danger_level VARCHAR(20) NOT NULL DEFAULT 'medium',
      status VARCHAR(20) NOT NULL DEFAULT 'active',
      photo_url VARCHAR(255),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    
    -- Додајемо неколико тестних података
    INSERT INTO wanted_persons (
      first_name, last_name, date_of_birth, nationality, 
      height, weight, eye_color, hair_color, 
      distinguishing_marks, last_known_location, wanted_for, 
      danger_level, status
    ) VALUES 
    (
      'Марко', 'Марковић', '1985-05-15', 'Србија', 
      185, 90, 'Плава', 'Црна', 
      'Ожиљак на левом образу', 'Нови Сад', 'Крађа, превара', 
      'medium', 'active'
    ),
    (
      'Јован', 'Јовановић', '1978-11-22', 'Србија', 
      175, 80, 'Браон', 'Браон', 
      'Тетоважа на десној руци', 'Београд', 'Разбојништво', 
      'high', 'active'
    ),
    (
      'Петар', 'Петровић', '1990-03-10', 'Србија', 
      182, 85, 'Зелена', 'Црна', 
      'Нема', 'Ниш', 'Насилничко понашање', 
      'low', 'captured'
    );
  END IF;
END $$;
