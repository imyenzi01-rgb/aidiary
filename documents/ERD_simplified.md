# 간소화 버전 - ERD 설계 문서

## 1. 개요

**목표**: 3시간 내 구현 가능한 최소 기능 버전
- 로그인 기능 없음 (단일 사용자)
- 간단한 LLM 챗봇
- 일기 자동 생성
- 이미지 생성 (DALL-E)
- 캘린더 대시보드
- Supabase 저장

## 2. 간소화된 ERD

```mermaid
erDiagram
    chat_sessions ||--o{ chat_messages : "contains"
    chat_sessions ||--o| diaries : "generates"

    chat_sessions {
        uuid id PK
        date diary_date
        varchar status
        timestamp created_at
    }

    chat_messages {
        uuid id PK
        uuid session_id FK
        varchar role
        text content
        timestamp created_at
    }

    diaries {
        uuid id PK
        uuid session_id FK
        date diary_date UK
        text diary_text
        text image_url
        timestamp created_at
    }
```

## 3. 테이블 정의

### 3.1 chat_sessions

**설명**: 대화 세션 (하나의 대화 = 하나의 일기)

**컬럼**:
| 컬럼명 | 데이터 타입 | NULL | 기본값 | 설명 |
|--------|------------|------|--------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | 세션 ID |
| `diary_date` | `DATE` | NOT NULL | - | 일기 작성 날짜 |
| `status` | `VARCHAR(20)` | NOT NULL | `'active'` | 'active', 'completed' |
| `created_at` | `TIMESTAMP` | NOT NULL | `NOW()` | 생성 시각 |

**제약조건**:
```sql
CHECK (status IN ('active', 'completed'))
```

### 3.2 chat_messages

**설명**: 대화 메시지

**컬럼**:
| 컬럼명 | 데이터 타입 | NULL | 기본값 | 설명 |
|--------|------------|------|--------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | 메시지 ID |
| `session_id` | `UUID` | NOT NULL | - | 세션 FK |
| `role` | `VARCHAR(20)` | NOT NULL | - | 'user' 또는 'assistant' |
| `content` | `TEXT` | NOT NULL | - | 메시지 내용 |
| `created_at` | `TIMESTAMP` | NOT NULL | `NOW()` | 생성 시각 |

**제약조건**:
```sql
CHECK (role IN ('user', 'assistant'))
```

### 3.3 diaries

**설명**: 생성된 일기 (텍스트 + 이미지)

**컬럼**:
| 컬럼명 | 데이터 타입 | NULL | 기본값 | 설명 |
|--------|------------|------|--------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | 일기 ID |
| `session_id` | `UUID` | NOT NULL | - | 세션 FK |
| `diary_date` | `DATE` | NOT NULL | - | 일기 날짜 |
| `diary_text` | `TEXT` | NOT NULL | - | 생성된 일기 텍스트 |
| `image_url` | `TEXT` | NULL | NULL | 생성된 이미지 URL |
| `created_at` | `TIMESTAMP` | NOT NULL | `NOW()` | 생성 시각 |

**제약조건**:
```sql
UNIQUE (diary_date)  -- 하루에 하나의 일기만
```

## 4. 마이그레이션 SQL

```sql
-- chat_sessions 테이블
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CHECK (status IN ('active', 'completed'))
);

-- chat_messages 테이블
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- diaries 테이블
CREATE TABLE diaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  diary_date DATE NOT NULL UNIQUE,
  diary_text TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX idx_diaries_date ON diaries(diary_date DESC);
```

## 5. 제거된 기능

- ✗ 사용자 인증 (users 테이블)
- ✗ Row Level Security
- ✗ 일기 편집 기능 (edited_text)
- ✗ 감정 태그
- ✗ 이미지 재생성 버전 관리
- ✗ Supabase Storage (외부 URL만 저장)

## 6. 데이터 플로우

1. 새 대화 시작 → `chat_sessions` 생성 (status: 'active')
2. 메시지 주고받기 → `chat_messages` 추가
3. 대화 종료 → LLM으로 일기 생성 + DALL-E로 이미지 생성
4. `diaries` 테이블에 저장 + `chat_sessions` status를 'completed'로 변경
