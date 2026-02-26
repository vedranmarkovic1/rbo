-- Додајемо photo_url колону у табелу persons_of_interest ако не постоји
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'persons_of_interest'
        AND column_name = 'photo_url'
    ) THEN
        ALTER TABLE persons_of_interest
        ADD COLUMN photo_url TEXT;
    END IF;
END $$;
