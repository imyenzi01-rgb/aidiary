-- ================================================
-- 간소화 버전 - Supabase 테이블 생성 스크립트
-- 생성일: 2026-01-29
-- ================================================

-- UUID 확장 활성화 (Supabase에는 기본적으로 활성화되어 있음)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- 1. chat_sessions 테이블
-- ================================================
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

  -- 제약조건
  CONSTRAINT chk_chat_sessions_status CHECK (status IN ('active', 'completed'))
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_chat_sessions_date ON chat_sessions(diary_date DESC);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON chat_sessions(status);

-- 코멘트
COMMENT ON TABLE chat_sessions IS '대화 세션 - 하나의 대화가 하나의 일기가 됨';
COMMENT ON COLUMN chat_sessions.diary_date IS '일기 작성 날짜';
COMMENT ON COLUMN chat_sessions.status IS '세션 상태: active(진행중), completed(완료)';

-- ================================================
-- 2. chat_messages 테이블
-- ================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

  -- 제약조건
  CONSTRAINT chk_chat_messages_role CHECK (role IN ('user', 'assistant'))
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);

-- 코멘트
COMMENT ON TABLE chat_messages IS 'AI와의 대화 메시지';
COMMENT ON COLUMN chat_messages.role IS '메시지 발신자: user(사용자) 또는 assistant(AI)';
COMMENT ON COLUMN chat_messages.content IS '메시지 내용';

-- ================================================
-- 3. diaries 테이블
-- ================================================
CREATE TABLE IF NOT EXISTS diaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  diary_date DATE NOT NULL UNIQUE,
  diary_text TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

  -- 제약조건
  CONSTRAINT uk_diaries_date UNIQUE (diary_date)
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_diaries_date ON diaries(diary_date DESC);
CREATE INDEX IF NOT EXISTS idx_diaries_session ON diaries(session_id);

-- 코멘트
COMMENT ON TABLE diaries IS '생성된 일기 (텍스트 + 이미지)';
COMMENT ON COLUMN diaries.diary_date IS '일기 날짜 (하루에 하나만 가능)';
COMMENT ON COLUMN diaries.diary_text IS 'AI가 생성한 일기 텍스트';
COMMENT ON COLUMN diaries.image_url IS '생성된 이미지 URL (DALL-E 또는 Gemini)';

-- ================================================
-- 완료 메시지
-- ================================================
DO $$
BEGIN
  RAISE NOTICE '✓ 테이블 생성 완료!';
  RAISE NOTICE '  - chat_sessions';
  RAISE NOTICE '  - chat_messages';
  RAISE NOTICE '  - diaries';
END $$;
