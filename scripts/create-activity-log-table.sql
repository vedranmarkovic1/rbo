-- Креирај табелу за историју активности
CREATE TABLE IF NOT EXISTS activity_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(255),
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Креирај индексе за бржу претрагу
CREATE INDEX IF NOT EXISTS idx_activity_log_username ON activity_log(username);
CREATE INDEX IF NOT EXISTS idx_activity_log_action ON activity_log(action);
CREATE INDEX IF NOT EXISTS idx_activity_log_resource_type ON activity_log(resource_type);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);

-- Додај коментаре
COMMENT ON TABLE activity_log IS 'Табела за чување историје активности корисника';
COMMENT ON COLUMN activity_log.username IS 'Корисничко име које је извршило акцију';
COMMENT ON COLUMN activity_log.action IS 'Тип акције (CREATE, UPDATE, DELETE, VIEW, LOGIN, LOGOUT)';
COMMENT ON COLUMN activity_log.resource_type IS 'Тип ресурса над којим је извршена акција';
COMMENT ON COLUMN activity_log.resource_id IS 'ID ресурса над којим је извршена акција';
COMMENT ON COLUMN activity_log.details IS 'Додатни детаљи о акцији у JSON формату';
