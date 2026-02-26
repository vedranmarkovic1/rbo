-- Креирање табеле за обавештења ако не постоји
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  notification_type VARCHAR(50) DEFAULT 'info',
  user_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Додавање неколико тестних обавештења
INSERT INTO notifications (title, content, notification_type, user_id, is_read)
VALUES
  ('Добродошли у систем', 'Добродошли у систем за безбедносне операције', 'info', NULL, false),
  ('Нова операција', 'Покренута је нова операција Орао', 'info', NULL, false),
  ('Системско ажурирање', 'Систем ће бити ажуриран сутра у 02:00', 'warning', NULL, false)
ON CONFLICT (id) DO NOTHING;
