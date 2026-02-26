-- Креирање табеле за службене белешке
CREATE TABLE IF NOT EXISTS official_notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subject TEXT NOT NULL,
    content TEXT NOT NULL,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Креирање индекса за бољу перформансу
CREATE INDEX IF NOT EXISTS idx_official_notes_author_id ON official_notes(author_id);
CREATE INDEX IF NOT EXISTS idx_official_notes_created_at ON official_notes(created_at);
CREATE INDEX IF NOT EXISTS idx_official_notes_title ON official_notes(title);

-- Додавање RLS (Row Level Security) политика
ALTER TABLE official_notes ENABLE ROW LEVEL SECURITY;

-- Политика за читање - сви аутентификовани корисници могу да читају
CREATE POLICY "Users can read official notes" ON official_notes
    FOR SELECT USING (auth.role() = 'authenticated');

-- Политика за креирање - сви аутентификовани корисници могу да креирају
CREATE POLICY "Users can create official notes" ON official_notes
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Политика за ажурирање - само аутор може да ажурира своју белешку
CREATE POLICY "Users can update their own official notes" ON official_notes
    FOR UPDATE USING (auth.uid() = author_id);

-- Политика за брисање - само аутор може да обрише своју белешку
CREATE POLICY "Users can delete their own official notes" ON official_notes
    FOR DELETE USING (auth.uid() = author_id);

-- Коментар на табелу
COMMENT ON TABLE official_notes IS 'Табела за чување службених белешки РБО система';
COMMENT ON COLUMN official_notes.title IS 'Наслов службене белешке';
COMMENT ON COLUMN official_notes.subject IS 'Предмет белешке - јасно навођење повода за састављање';
COMMENT ON COLUMN official_notes.content IS 'Садржај службене белешке';
COMMENT ON COLUMN official_notes.author_id IS 'ID аутора белешке (референца на users табелу)';
