# 대화형 AI 일기 서비스 ERD 설계 문서

---

## 1. 문서 개요

### 1.1 설계 목표

본 문서는 **대화형 AI 일기 서비스**의 데이터베이스 스키마를 정의하며, 다음 원칙을 중심으로 설계되었습니다:

- **데이터 무결성**: 비즈니스 규칙을 데이터베이스 레벨에서 강제
- **프라이버시 보호**: Row Level Security(RLS)를 통한 사용자별 데이터 격리
- **확장성**: 미래 기능 확장 시에도 스키마 변경 최소화
- **성능 최적화**: 캘린더 뷰 및 일기 조회에 최적화된 인덱스 전략
- **명확한 책임 분리**: 원본 대화 데이터와 생성된 일기 콘텐츠의 논리적 분리

### 1.2 데이터베이스 정보

- **DBMS**: PostgreSQL 15+ (Supabase)
- **정규화 수준**: 3NF (제3정규형)
- **인증 시스템**: Supabase Auth
- **보안**: Row Level Security (RLS) 활성화

### 1.3 비즈니스 도메인 요약

사용자는 AI 챗봇과 대화를 통해 하루를 회고하고, 대화가 종료되면:
1. AI가 대화 내용을 바탕으로 일기 텍스트를 생성
2. 일기 내용을 기반으로 일러스트레이션 이미지 1장을 생성
3. 생성된 일기와 이미지는 특정 날짜에 연결되어 캘린더에 표시

---

## 2. ERD 다이어그램 (Mermaid)

```mermaid
erDiagram
    users ||--o{ chat_sessions : "has"
    users ||--o{ diary_entries : "owns"
    chat_sessions ||--o{ chat_messages : "contains"
    chat_sessions ||--o| diary_entries : "generates"
    diary_entries ||--|| diary_images : "has"

    users {
        uuid id PK "Supabase Auth user ID"
        varchar email UK "User email"
        varchar display_name "User display name"
        timestamp created_at "Account creation time"
        timestamp updated_at "Last profile update"
        jsonb preferences "User preferences (theme, etc.)"
    }

    chat_sessions {
        uuid id PK "Session unique ID"
        uuid user_id FK "Owner of session"
        date diary_date UK "Target diary date"
        varchar status "active, completed, abandoned"
        timestamp started_at "Session start time"
        timestamp ended_at "Session end time"
        timestamp created_at "Record creation time"
        timestamp updated_at "Record update time"
    }

    chat_messages {
        uuid id PK "Message unique ID"
        uuid session_id FK "Parent chat session"
        varchar role "user or assistant"
        text content "Message content"
        integer sequence_number "Message order in session"
        timestamp created_at "Message sent time"
    }

    diary_entries {
        uuid id PK "Diary entry unique ID"
        uuid user_id FK "Owner of diary"
        uuid session_id FK "Source chat session (nullable)"
        date entry_date UK "Diary date (per user)"
        text generated_text "AI-generated diary text"
        text edited_text "User-edited text (nullable)"
        varchar mood_tag "Emotion tag (nullable)"
        boolean is_edited "Whether user edited"
        timestamp created_at "Diary creation time"
        timestamp updated_at "Last edit time"
    }

    diary_images {
        uuid id PK "Image unique ID"
        uuid diary_entry_id FK "Parent diary entry"
        varchar storage_path UK "Supabase Storage path"
        varchar image_url "Public/signed URL"
        text generation_prompt "Prompt used for generation"
        varchar generation_model "Model name (e.g., dall-e-3)"
        integer generation_version "Version number (for regeneration)"
        timestamp created_at "Image creation time"
    }
```

---

## 3. 엔티티 정의 (Entity Definitions)

### 3.1 users

**설명**: 서비스를 사용하는 사용자 계정 정보

**비즈니스 규칙**:
- Supabase Auth의 `auth.users` 테이블과 연동되는 프로필 확장 테이블
- `id`는 Supabase Auth의 user ID와 동일 (UUID)
- 이메일은 고유해야 하며, 로그인에 사용됨

**속성 상세**:

| 컬럼명 | 데이터 타입 | NULL | 기본값 | 제약조건 | 설명 |
|--------|------------|------|--------|----------|------|
| `id` | `UUID` | NOT NULL | - | PK | Supabase Auth user ID |
| `email` | `VARCHAR(255)` | NOT NULL | - | UNIQUE | 사용자 이메일 |
| `display_name` | `VARCHAR(100)` | NULL | NULL | - | 사용자 표시 이름 |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 계정 생성 시각 |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 프로필 수정 시각 |
| `preferences` | `JSONB` | NULL | `'{}'::jsonb` | - | 사용자 설정 (테마, 알림 등) |

**인덱스**:
- Primary Key: `id`
- Unique Index: `email`

**RLS 정책**:
- 사용자는 본인의 레코드만 조회/수정 가능

---

### 3.2 chat_sessions

**설명**: AI 챗봇과의 대화 세션

**비즈니스 규칙**:
- 하나의 세션은 특정 날짜의 일기 작성을 목표로 함
- 하나의 사용자가 같은 날짜에 여러 세션을 시작할 수 있으나, 완료된 세션은 하나만 존재
- 세션 상태: `active` (진행 중), `completed` (일기 생성 완료), `abandoned` (중단됨)

**속성 상세**:

| 컬럼명 | 데이터 타입 | NULL | 기본값 | 제약조건 | 설명 |
|--------|------------|------|--------|----------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK | 세션 고유 ID |
| `user_id` | `UUID` | NOT NULL | - | FK → users(id) | 세션 소유자 |
| `diary_date` | `DATE` | NOT NULL | - | - | 목표 일기 날짜 |
| `status` | `VARCHAR(20)` | NOT NULL | `'active'` | CHECK | 'active', 'completed', 'abandoned' |
| `started_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 세션 시작 시각 |
| `ended_at` | `TIMESTAMP WITH TIME ZONE` | NULL | NULL | - | 세션 종료 시각 |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 레코드 생성 시각 |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 레코드 수정 시각 |

**인덱스**:
- Primary Key: `id`
- Index: `(user_id, diary_date)` - 사용자별 날짜 조회 최적화
- Index: `(user_id, status)` - 활성 세션 조회

**제약조건**:
- `CHECK (status IN ('active', 'completed', 'abandoned'))`
- `CHECK (ended_at IS NULL OR ended_at >= started_at)`

**RLS 정책**:
- 사용자는 본인의 세션만 조회/수정 가능

**Note**:
- 동일 사용자가 동일 날짜에 여러 세션을 가질 수 있음 (재시작 시나리오)
- 완료된 세션(`completed`)은 `diary_entries`와 연결됨

---

### 3.3 chat_messages

**설명**: 챗봇과의 개별 메시지

**비즈니스 규칙**:
- 하나의 세션은 여러 메시지로 구성
- 메시지는 `user` (사용자) 또는 `assistant` (AI)가 발신
- 메시지 순서는 `sequence_number`로 관리

**속성 상세**:

| 컬럼명 | 데이터 타입 | NULL | 기본값 | 제약조건 | 설명 |
|--------|------------|------|--------|----------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK | 메시지 고유 ID |
| `session_id` | `UUID` | NOT NULL | - | FK → chat_sessions(id) | 부모 세션 ID |
| `role` | `VARCHAR(20)` | NOT NULL | - | CHECK | 'user' 또는 'assistant' |
| `content` | `TEXT` | NOT NULL | - | - | 메시지 내용 |
| `sequence_number` | `INTEGER` | NOT NULL | - | - | 세션 내 메시지 순서 (1부터 시작) |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 메시지 전송 시각 |

**인덱스**:
- Primary Key: `id`
- Index: `(session_id, sequence_number)` - 메시지 순서 조회 최적화
- Index: `session_id` - 세션별 메시지 목록 조회

**제약조건**:
- `CHECK (role IN ('user', 'assistant'))`
- `UNIQUE (session_id, sequence_number)` - 세션 내 순서 번호 중복 방지

**RLS 정책**:
- 사용자는 본인의 세션에 속한 메시지만 조회 가능

**Note**:
- `sequence_number`는 클라이언트가 아닌 서버에서 자동 생성 권장
- 메시지는 수정 불가 (immutable)

---

### 3.4 diary_entries

**설명**: 생성된 일기 항목

**비즈니스 규칙**:
- 하나의 사용자는 하나의 날짜에 하나의 일기만 보유 가능
- AI가 생성한 텍스트(`generated_text`)와 사용자가 편집한 텍스트(`edited_text`)를 분리 저장
- 사용자가 편집하지 않은 경우 `edited_text`는 NULL
- `session_id`는 nullable (수동으로 작성된 일기 대비)

**속성 상세**:

| 컬럼명 | 데이터 타입 | NULL | 기본값 | 제약조건 | 설명 |
|--------|------------|------|--------|----------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK | 일기 고유 ID |
| `user_id` | `UUID` | NOT NULL | - | FK → users(id) | 일기 소유자 |
| `session_id` | `UUID` | NULL | NULL | FK → chat_sessions(id) | 원본 대화 세션 (nullable) |
| `entry_date` | `DATE` | NOT NULL | - | - | 일기 날짜 |
| `generated_text` | `TEXT` | NOT NULL | - | - | AI 생성 원본 텍스트 |
| `edited_text` | `TEXT` | NULL | NULL | - | 사용자 편집 텍스트 |
| `mood_tag` | `VARCHAR(50)` | NULL | NULL | - | 감정 태그 (예: '기쁨', '우울', '평온') |
| `is_edited` | `BOOLEAN` | NOT NULL | `FALSE` | - | 사용자 편집 여부 |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 일기 생성 시각 |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 마지막 수정 시각 |

**인덱스**:
- Primary Key: `id`
- Unique Index: `(user_id, entry_date)` - 사용자별 날짜 고유성 보장
- Index: `user_id` - 사용자별 일기 목록 조회
- Index: `entry_date` - 날짜별 조회
- Index: `mood_tag` - 감정 필터링 (nice-to-have)

**제약조건**:
- `UNIQUE (user_id, entry_date)` - 한 사용자가 동일 날짜에 하나의 일기만 보유

**RLS 정책**:
- 사용자는 본인의 일기만 조회/수정 가능

**Note**:
- 표시할 텍스트는 `edited_text IS NOT NULL ? edited_text : generated_text` 로직 사용
- `session_id`가 NULL인 경우: 미래 확장 (수동 일기 작성)

---

### 3.5 diary_images

**설명**: 일기에 첨부된 생성 이미지

**비즈니스 규칙**:
- 하나의 일기는 정확히 하나의 이미지를 보유
- 이미지 재생성 시 `generation_version`이 증가
- 실제 이미지 파일은 Supabase Storage에 저장되며, 경로만 DB에 저장

**속성 상세**:

| 컬럼명 | 데이터 타입 | NULL | 기본값 | 제약조건 | 설명 |
|--------|------------|------|--------|----------|------|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK | 이미지 고유 ID |
| `diary_entry_id` | `UUID` | NOT NULL | - | FK → diary_entries(id), UNIQUE | 부모 일기 ID |
| `storage_path` | `VARCHAR(500)` | NOT NULL | - | UNIQUE | Supabase Storage 경로 |
| `image_url` | `VARCHAR(1000)` | NULL | NULL | - | 공개/서명된 URL (캐시용) |
| `generation_prompt` | `TEXT` | NULL | NULL | - | 이미지 생성에 사용된 프롬프트 |
| `generation_model` | `VARCHAR(100)` | NULL | NULL | - | 사용된 모델 (예: 'dall-e-3') |
| `generation_version` | `INTEGER` | NOT NULL | `1` | - | 재생성 버전 번호 |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | NOT NULL | `NOW()` | - | 이미지 생성 시각 |

**인덱스**:
- Primary Key: `id`
- Unique Index: `diary_entry_id` - 1:1 관계 보장
- Unique Index: `storage_path` - 파일 경로 중복 방지

**제약조건**:
- `UNIQUE (diary_entry_id)` - 하나의 일기는 하나의 이미지만 보유
- `CHECK (generation_version > 0)` - 버전은 1 이상

**RLS 정책**:
- 사용자는 본인의 일기에 속한 이미지만 조회 가능 (JOIN 통해 확인)

**Note**:
- `storage_path` 형식 예: `{user_id}/images/{entry_date}.png`
- 이미지 재생성 시 기존 레코드 업데이트 (새 레코드 생성 안 함)
- `image_url`은 성능 최적화를 위한 캐시 필드 (Storage에서 URL 재생성 비용 절감)

---

## 4. 관계 매핑 (Relationship Mappings)

### 4.1 관계 요약 테이블

| 부모 엔티티 | 자식 엔티티 | 관계 유형 | Cardinality | 외래 키 | 설명 |
|------------|------------|----------|-------------|---------|------|
| `users` | `chat_sessions` | 1:N | 1:0..* | `chat_sessions.user_id` | 한 사용자는 여러 세션 보유 |
| `users` | `diary_entries` | 1:N | 1:0..* | `diary_entries.user_id` | 한 사용자는 여러 일기 보유 |
| `chat_sessions` | `chat_messages` | 1:N | 1:1..* | `chat_messages.session_id` | 한 세션은 여러 메시지 포함 |
| `chat_sessions` | `diary_entries` | 1:0..1 | 1:0..1 | `diary_entries.session_id` | 한 세션은 최대 하나의 일기 생성 |
| `diary_entries` | `diary_images` | 1:1 | 1:1 | `diary_images.diary_entry_id` | 한 일기는 정확히 하나의 이미지 보유 |

### 4.2 관계별 상세 설명

#### 4.2.1 users → chat_sessions (1:N)

**관계 설명**:
- 한 사용자는 여러 개의 대화 세션을 가질 수 있음
- 세션은 사용자 없이 존재할 수 없음 (필수 관계)

**외래 키**:
```sql
ALTER TABLE chat_sessions
ADD CONSTRAINT fk_chat_sessions_user
FOREIGN KEY (user_id)
REFERENCES users(id)
ON DELETE CASCADE;
```

**삭제 규칙**: `CASCADE` - 사용자 삭제 시 모든 세션도 삭제

---

#### 4.2.2 users → diary_entries (1:N)

**관계 설명**:
- 한 사용자는 여러 개의 일기를 가질 수 있음
- 일기는 사용자 없이 존재할 수 없음 (필수 관계)

**외래 키**:
```sql
ALTER TABLE diary_entries
ADD CONSTRAINT fk_diary_entries_user
FOREIGN KEY (user_id)
REFERENCES users(id)
ON DELETE CASCADE;
```

**삭제 규칙**: `CASCADE` - 사용자 삭제 시 모든 일기도 삭제

---

#### 4.2.3 chat_sessions → chat_messages (1:N)

**관계 설명**:
- 한 세션은 여러 개의 메시지로 구성됨
- 메시지는 세션 없이 존재할 수 없음 (필수 관계)

**외래 키**:
```sql
ALTER TABLE chat_messages
ADD CONSTRAINT fk_chat_messages_session
FOREIGN KEY (session_id)
REFERENCES chat_sessions(id)
ON DELETE CASCADE;
```

**삭제 규칙**: `CASCADE` - 세션 삭제 시 모든 메시지도 삭제

---

#### 4.2.4 chat_sessions → diary_entries (1:0..1)

**관계 설명**:
- 한 세션은 최대 하나의 일기를 생성할 수 있음
- 일기는 세션 없이도 존재 가능 (선택적 관계, 미래 수동 작성 대비)

**외래 키**:
```sql
ALTER TABLE diary_entries
ADD CONSTRAINT fk_diary_entries_session
FOREIGN KEY (session_id)
REFERENCES chat_sessions(id)
ON DELETE SET NULL;
```

**삭제 규칙**: `SET NULL` - 세션 삭제 시 일기는 유지되며 `session_id`만 NULL로 변경

**Note**:
- `session_id`가 NULL이면 수동 작성된 일기 (미래 기능)
- 완료된 세션(`status='completed'`)은 반드시 `diary_entries`와 연결되어야 함 (애플리케이션 레벨 검증)

---

#### 4.2.5 diary_entries → diary_images (1:1)

**관계 설명**:
- 한 일기는 정확히 하나의 이미지를 보유
- 이미지는 일기 없이 존재할 수 없음 (필수 관계)

**외래 키**:
```sql
ALTER TABLE diary_images
ADD CONSTRAINT fk_diary_images_entry
FOREIGN KEY (diary_entry_id)
REFERENCES diary_entries(id)
ON DELETE CASCADE;
```

**고유 제약조건**:
```sql
ALTER TABLE diary_images
ADD CONSTRAINT uk_diary_images_entry
UNIQUE (diary_entry_id);
```

**삭제 규칙**: `CASCADE` - 일기 삭제 시 이미지도 삭제

**Note**:
- 1:1 관계이므로 `diary_images.diary_entry_id`는 UNIQUE 제약 필요
- 이미지 재생성 시 기존 레코드를 업데이트 (새 레코드 생성 안 함)

---

## 5. Primary Key 및 Foreign Key 구조

### 5.1 Primary Key 요약

| 테이블 | Primary Key | 타입 | 생성 방식 |
|--------|-------------|------|-----------|
| `users` | `id` | `UUID` | Supabase Auth 제공 |
| `chat_sessions` | `id` | `UUID` | `gen_random_uuid()` |
| `chat_messages` | `id` | `UUID` | `gen_random_uuid()` |
| `diary_entries` | `id` | `UUID` | `gen_random_uuid()` |
| `diary_images` | `id` | `UUID` | `gen_random_uuid()` |

**설계 원칙**:
- 모든 테이블은 UUID를 Primary Key로 사용
- UUID는 분산 환경에서 충돌 없이 고유성 보장
- Supabase의 기본 함수 `gen_random_uuid()` 활용

### 5.2 Foreign Key 요약

| 테이블 | 외래 키 컬럼 | 참조 테이블 | 참조 컬럼 | ON DELETE |
|--------|-------------|------------|-----------|-----------|
| `chat_sessions` | `user_id` | `users` | `id` | CASCADE |
| `chat_messages` | `session_id` | `chat_sessions` | `id` | CASCADE |
| `diary_entries` | `user_id` | `users` | `id` | CASCADE |
| `diary_entries` | `session_id` | `chat_sessions` | `id` | SET NULL |
| `diary_images` | `diary_entry_id` | `diary_entries` | `id` | CASCADE |

### 5.3 Cascade 규칙 설명

**CASCADE 사용 케이스**:
- 부모 레코드 삭제 시 자식 레코드도 함께 삭제해야 하는 경우
- 예: 사용자 삭제 → 모든 세션, 일기, 메시지 삭제

**SET NULL 사용 케이스**:
- 부모 레코드 삭제 시 자식 레코드는 유지하되, 참조만 해제
- 예: 대화 세션 삭제 → 일기는 유지, `session_id`만 NULL

---

## 6. 인덱스 전략 (Index Strategy)

### 6.1 인덱스 설계 원칙

- **쿼리 패턴 기반**: 자주 실행되는 쿼리를 분석하여 인덱스 설계
- **복합 인덱스 우선**: 여러 컬럼을 함께 조회하는 경우 복합 인덱스 사용
- **선택도 고려**: 고유값이 많은 컬럼을 인덱스의 앞에 배치
- **커버링 인덱스**: 가능한 경우 인덱스만으로 쿼리 해결

### 6.2 테이블별 인덱스 상세

#### 6.2.1 users

```sql
-- Primary Key (자동 생성)
CREATE UNIQUE INDEX users_pkey ON users(id);

-- Email uniqueness (로그인 최적화)
CREATE UNIQUE INDEX users_email_key ON users(email);
```

**쿼리 예시**:
```sql
-- 이메일로 사용자 조회 (로그인)
SELECT * FROM users WHERE email = 'user@example.com';
```

---

#### 6.2.2 chat_sessions

```sql
-- Primary Key
CREATE UNIQUE INDEX chat_sessions_pkey ON chat_sessions(id);

-- 사용자별 날짜 조회 (복합 인덱스)
CREATE INDEX idx_chat_sessions_user_date 
ON chat_sessions(user_id, diary_date);

-- 사용자별 활성 세션 조회
CREATE INDEX idx_chat_sessions_user_status 
ON chat_sessions(user_id, status);

-- 날짜별 세션 조회 (분석용)
CREATE INDEX idx_chat_sessions_diary_date 
ON chat_sessions(diary_date);
```

**쿼리 예시**:
```sql
-- 특정 날짜의 활성 세션 조회
SELECT * FROM chat_sessions 
WHERE user_id = 'xxx' 
  AND diary_date = '2025-01-15' 
  AND status = 'active';

-- 사용자의 최근 세션 목록
SELECT * FROM chat_sessions 
WHERE user_id = 'xxx' 
ORDER BY started_at DESC 
LIMIT 10;
```

---

#### 6.2.3 chat_messages

```sql
-- Primary Key
CREATE UNIQUE INDEX chat_messages_pkey ON chat_messages(id);

-- 세션별 메시지 순서 조회 (복합 인덱스 + UNIQUE)
CREATE UNIQUE INDEX idx_chat_messages_session_seq 
ON chat_messages(session_id, sequence_number);

-- 세션별 메시지 목록
CREATE INDEX idx_chat_messages_session 
ON chat_messages(session_id);
```

**쿼리 예시**:
```sql
-- 세션의 모든 메시지를 순서대로 조회
SELECT * FROM chat_messages 
WHERE session_id = 'xxx' 
ORDER BY sequence_number ASC;

-- 메시지 삽입 시 중복 방지
INSERT INTO chat_messages (...) 
VALUES (...) 
ON CONFLICT (session_id, sequence_number) DO NOTHING;
```

---

#### 6.2.4 diary_entries

```sql
-- Primary Key
CREATE UNIQUE INDEX diary_entries_pkey ON diary_entries(id);

-- 사용자별 날짜 고유성 (UNIQUE, 캘린더 조회 최적화)
CREATE UNIQUE INDEX idx_diary_entries_user_date 
ON diary_entries(user_id, entry_date);

-- 사용자별 일기 목록
CREATE INDEX idx_diary_entries_user 
ON diary_entries(user_id);

-- 날짜별 일기 조회
CREATE INDEX idx_diary_entries_date 
ON diary_entries(entry_date);

-- 감정 태그 필터링 (nice-to-have)
CREATE INDEX idx_diary_entries_mood 
ON diary_entries(mood_tag) 
WHERE mood_tag IS NOT NULL;
```

**쿼리 예시**:
```sql
-- 캘린더 월별 조회 (핵심 쿼리)
SELECT entry_date, id 
FROM diary_entries 
WHERE user_id = 'xxx' 
  AND entry_date >= '2025-01-01' 
  AND entry_date < '2025-02-01'
ORDER BY entry_date ASC;

-- 특정 날짜 일기 조회
SELECT * FROM diary_entries 
WHERE user_id = 'xxx' 
  AND entry_date = '2025-01-15';

-- 감정별 필터링
SELECT * FROM diary_entries 
WHERE user_id = 'xxx' 
  AND mood_tag = '기쁨'
ORDER BY entry_date DESC;
```

---

#### 6.2.5 diary_images

```sql
-- Primary Key
CREATE UNIQUE INDEX diary_images_pkey ON diary_images(id);

-- 일기별 이미지 (1:1 관계 보장)
CREATE UNIQUE INDEX idx_diary_images_entry 
ON diary_images(diary_entry_id);

-- Storage 경로 고유성
CREATE UNIQUE INDEX idx_diary_images_storage_path 
ON diary_images(storage_path);
```

**쿼리 예시**:
```sql
-- 일기와 함께 이미지 조회 (JOIN)
SELECT d.*, i.image_url, i.storage_path
FROM diary_entries d
LEFT JOIN diary_images i ON d.id = i.diary_entry_id
WHERE d.user_id = 'xxx' 
  AND d.entry_date = '2025-01-15';
```

---

### 6.3 성능 최적화 전략

#### 6.3.1 캘린더 월별 조회 최적화

**요구사항**: 300ms 이하

**쿼리**:
```sql
-- 캘린더 썸네일 데이터 (최적화된 버전)
SELECT 
  d.entry_date,
  d.id AS diary_id,
  i.image_url
FROM diary_entries d
INNER JOIN diary_images i ON d.id = i.diary_entry_id
WHERE d.user_id = 'xxx'
  AND d.entry_date >= '2025-01-01'
  AND d.entry_date < '2025-02-01'
ORDER BY d.entry_date ASC;
```

**최적화 포인트**:
1. `idx_diary_entries_user_date` 인덱스로 빠른 필터링
2. `idx_diary_images_entry` 인덱스로 효율적인 JOIN
3. 필요한 컬럼만 SELECT (이미지 URL, 날짜)

**예상 성능**:
- 인덱스 스캔: ~30개 행 (월별)
- JOIN: 1:1 관계, O(1)
- 총 소요 시간: < 50ms

---

#### 6.3.2 일기 상세 조회 최적화

**쿼리**:
```sql
-- 일기 전체 내용 + 이미지
SELECT 
  d.*,
  i.image_url,
  i.storage_path,
  COALESCE(d.edited_text, d.generated_text) AS display_text
FROM diary_entries d
LEFT JOIN diary_images i ON d.id = i.diary_entry_id
WHERE d.user_id = 'xxx'
  AND d.entry_date = '2025-01-15';
```

**최적화 포인트**:
1. `idx_diary_entries_user_date` 인덱스로 즉시 조회
2. COALESCE로 표시할 텍스트를 DB에서 계산
3. LEFT JOIN으로 이미지 없는 경우도 처리

---

#### 6.3.3 대화 히스토리 조회 최적화

**쿼리**:
```sql
-- 세션의 모든 메시지 (순서대로)
SELECT 
  role,
  content,
  created_at
FROM chat_messages
WHERE session_id = 'xxx'
ORDER BY sequence_number ASC;
```

**최적화 포인트**:
1. `idx_chat_messages_session_seq` 인덱스로 정렬 없이 조회
2. 커버링 인덱스 고려 (role, content를 인덱스에 포함 - 선택적)

---

### 6.4 인덱스 유지보수 전략

**정기 분석**:
```sql
-- 인덱스 사용 통계 확인
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC;

-- 사용되지 않는 인덱스 확인
SELECT 
  schemaname || '.' || tablename AS table,
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
  AND indexrelname NOT LIKE '%pkey%';
```

---

## 7. 제약 조건 및 비즈니스 규칙 (Constraints and Business Rules)

### 7.1 데이터 무결성 제약

#### 7.1.1 NOT NULL 제약

| 테이블 | 컬럼 | 이유 |
|--------|------|------|
| 모든 테이블 | `id`, `created_at` | 기본 필수 필드 |
| `users` | `email` | 로그인 필수 |
| `chat_sessions` | `user_id`, `diary_date`, `status` | 세션의 필수 속성 |
| `chat_messages` | `session_id`, `role`, `content`, `sequence_number` | 메시지 필수 속성 |
| `diary_entries` | `user_id`, `entry_date`, `generated_text` | 일기 필수 속성 |
| `diary_images` | `diary_entry_id`, `storage_path` | 이미지 필수 속성 |

#### 7.1.2 UNIQUE 제약

```sql
-- users
ALTER TABLE users ADD CONSTRAINT uk_users_email UNIQUE (email);

-- diary_entries (사용자별 날짜 고유성)
ALTER TABLE diary_entries ADD CONSTRAINT uk_diary_entries_user_date 
UNIQUE (user_id, entry_date);

-- diary_images (일기별 이미지 1:1)
ALTER TABLE diary_images ADD CONSTRAINT uk_diary_images_entry 
UNIQUE (diary_entry_id);

-- diary_images (스토리지 경로 고유성)
ALTER TABLE diary_images ADD CONSTRAINT uk_diary_images_storage_path 
UNIQUE (storage_path);

-- chat_messages (세션 내 순서 고유성)
ALTER TABLE chat_messages ADD CONSTRAINT uk_chat_messages_session_seq 
UNIQUE (session_id, sequence_number);
```

#### 7.1.3 CHECK 제약

```sql
-- chat_sessions: status 열거형
ALTER TABLE chat_sessions ADD CONSTRAINT chk_chat_sessions_status
CHECK (status IN ('active', 'completed', 'abandoned'));

-- chat_sessions: 종료 시각은 시작 시각 이후
ALTER TABLE chat_sessions ADD CONSTRAINT chk_chat_sessions_end_after_start
CHECK (ended_at IS NULL OR ended_at >= started_at);

-- chat_messages: role 열거형
ALTER TABLE chat_messages ADD CONSTRAINT chk_chat_messages_role
CHECK (role IN ('user', 'assistant'));

-- chat_messages: sequence_number는 양수
ALTER TABLE chat_messages ADD CONSTRAINT chk_chat_messages_seq_positive
CHECK (sequence_number > 0);

-- diary_images: generation_version은 양수
ALTER TABLE diary_images ADD CONSTRAINT chk_diary_images_version_positive
CHECK (generation_version > 0);
```

### 7.2 비즈니스 규칙 구현

#### 7.2.1 한 사용자는 하루에 하나의 일기만 작성 가능

**구현**:
```sql
-- UNIQUE 제약으로 강제
ALTER TABLE diary_entries ADD CONSTRAINT uk_diary_entries_user_date 
UNIQUE (user_id, entry_date);
```

**예외 처리**:
```sql
-- 일기 삽입 시 중복 처리
INSERT INTO diary_entries (user_id, entry_date, ...)
VALUES ('xxx', '2025-01-15', ...)
ON CONFLICT (user_id, entry_date) 
DO UPDATE SET 
  generated_text = EXCLUDED.generated_text,
  updated_at = NOW();
```

---

#### 7.2.2 하나의 일기는 정확히 하나의 이미지를 보유

**구현**:
```sql
-- UNIQUE 제약으로 1:1 관계 강제
ALTER TABLE diary_images ADD CONSTRAINT uk_diary_images_entry 
UNIQUE (diary_entry_id);
```

**삽입 로직**:
```sql
-- 일기 생성 후 이미지 삽입
-- Transaction으로 묶어서 원자성 보장
BEGIN;
  INSERT INTO diary_entries (...) VALUES (...) RETURNING id;
  INSERT INTO diary_images (diary_entry_id, ...) VALUES (...);
COMMIT;
```

---

#### 7.2.3 완료된 세션은 반드시 일기를 생성해야 함

**애플리케이션 레벨 검증**:
```sql
-- 세션 완료 시 일기 생성 확인
UPDATE chat_sessions 
SET status = 'completed', ended_at = NOW()
WHERE id = 'xxx'
  AND EXISTS (
    SELECT 1 FROM diary_entries 
    WHERE session_id = 'xxx'
  );
```

**대안 (DB 트리거)**:
```sql
CREATE OR REPLACE FUNCTION check_completed_session_has_diary()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    IF NOT EXISTS (
      SELECT 1 FROM diary_entries 
      WHERE session_id = NEW.id
    ) THEN
      RAISE EXCEPTION 'Completed session must have a diary entry';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_completed_session
BEFORE UPDATE ON chat_sessions
FOR EACH ROW
EXECUTE FUNCTION check_completed_session_has_diary();
```

---

#### 7.2.4 메시지 순서는 1부터 시작하며 연속적이어야 함

**애플리케이션 레벨 관리**:
```sql
-- 새 메시지 삽입 시 자동 순서 부여
INSERT INTO chat_messages (session_id, role, content, sequence_number)
SELECT 
  'xxx', 
  'user', 
  'Hello', 
  COALESCE(MAX(sequence_number), 0) + 1
FROM chat_messages
WHERE session_id = 'xxx';
```

---

## 8. 데이터 타입 및 검증 규칙 (Data Types and Validation Rules)

### 8.1 데이터 타입 선택 기준

| 데이터 종류 | PostgreSQL 타입 | 이유 |
|------------|----------------|------|
| 고유 식별자 | `UUID` | 분산 환경 고유성, 보안 (예측 불가) |
| 이메일 | `VARCHAR(255)` | 표준 이메일 최대 길이 |
| 짧은 텍스트 | `VARCHAR(100~500)` | 고정 길이 제한 |
| 긴 텍스트 | `TEXT` | 길이 제한 없음 (일기 내용, 대화 메시지) |
| 날짜 | `DATE` | 일기 날짜 (시간 정보 불필요) |
| 타임스탬프 | `TIMESTAMP WITH TIME ZONE` | 타임존 고려한 정확한 시각 |
| 불리언 | `BOOLEAN` | True/False 플래그 |
| 정수 | `INTEGER` | 순서 번호, 버전 번호 |
| JSON | `JSONB` | 비정형 데이터 (사용자 설정) |

### 8.2 컬럼별 검증 규칙

#### 8.2.1 users

```sql
-- email: 이메일 형식 검증
ALTER TABLE users ADD CONSTRAINT chk_users_email_format
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- display_name: 최소 1자, 최대 100자
ALTER TABLE users ADD CONSTRAINT chk_users_display_name_length
CHECK (display_name IS NULL OR (LENGTH(display_name) >= 1 AND LENGTH(display_name) <= 100));
```

#### 8.2.2 chat_sessions

```sql
-- diary_date: 미래 날짜 방지 (선택적)
ALTER TABLE chat_sessions ADD CONSTRAINT chk_chat_sessions_date_not_future
CHECK (diary_date <= CURRENT_DATE);
```

#### 8.2.3 chat_messages

```sql
-- content: 최소 1자 (빈 메시지 방지)
ALTER TABLE chat_messages ADD CONSTRAINT chk_chat_messages_content_not_empty
CHECK (LENGTH(TRIM(content)) > 0);
```

#### 8.2.4 diary_entries

```sql
-- entry_date: 미래 날짜 방지 (선택적)
ALTER TABLE diary_entries ADD CONSTRAINT chk_diary_entries_date_not_future
CHECK (entry_date <= CURRENT_DATE);

-- generated_text: 최소 10자 (너무 짧은 일기 방지)
ALTER TABLE diary_entries ADD CONSTRAINT chk_diary_entries_generated_text_length
CHECK (LENGTH(generated_text) >= 10);

-- mood_tag: 허용된 감정만 (선택적)
ALTER TABLE diary_entries ADD CONSTRAINT chk_diary_entries_mood_tag
CHECK (mood_tag IS NULL OR mood_tag IN ('기쁨', '우울', '평온', '불안', '흥분', '분노', '슬픔'));
```

#### 8.2.5 diary_images

```sql
-- storage_path: 경로 형식 검증 (예: {user_id}/images/{date}.png)
ALTER TABLE diary_images ADD CONSTRAINT chk_diary_images_storage_path_format
CHECK (storage_path ~ '^[a-f0-9-]+/images/\d{4}-\d{2}-\d{2}\.(png|jpg|jpeg|webp)$');

-- image_url: URL 형식 검증 (선택적)
ALTER TABLE diary_images ADD CONSTRAINT chk_diary_images_url_format
CHECK (image_url IS NULL OR image_url ~ '^https?://');
```

---

## 9. 정규화 분석 (Normalization Analysis)

### 9.1 정규화 수준 검증

본 스키마는 **제3정규형(3NF)**을 준수합니다.

#### 9.1.1 제1정규형 (1NF)

**조건**: 모든 속성은 원자값(atomic value)이어야 함

**검증**:
- ✅ 모든 컬럼은 단일 값 저장
- ✅ 배열이나 중첩 구조 없음
- ✅ `preferences` (JSONB)는 비정형 데이터로 예외 처리

#### 9.1.2 제2정규형 (2NF)

**조건**: 1NF를 만족하고, 모든 비키 속성이 기본키에 완전 함수 종속

**검증**:
- ✅ 모든 테이블은 단일 컬럼 기본키(UUID) 사용
- ✅ 부분 함수 종속 없음

#### 9.1.3 제3정규형 (3NF)

**조건**: 2NF를 만족하고, 이행적 함수 종속 없음

**검증**:

| 테이블 | 잠재적 이행 종속 | 해결 방법 |
|--------|-----------------|-----------|
| `diary_entries` | `user_id → session_id → user_id` | `session_id`는 nullable, 독립적 외래키 |
| `diary_images` | `diary_entry_id → user_id` | 이행 종속 허용 (성능상 JOIN 필요) |

**분석**:
- `diary_entries`의 `user_id`와 `session_id`는 모두 독립적 외래키
- `diary_images`에서 `user_id`를 저장하지 않음 (JOIN으로 해결)

### 9.2 비정규화 고려사항

#### 9.2.1 읽기 성능 최적화를 위한 비정규화

**시나리오**: 캘린더 뷰에서 이미지 URL 조회 시 매번 JOIN 필요

**현재 구조**:
```sql
SELECT d.entry_date, i.image_url
FROM diary_entries d
JOIN diary_images i ON d.id = i.diary_entry_id
WHERE d.user_id = 'xxx' AND d.entry_date >= '2025-01-01';
```

**비정규화 옵션** (선택적):
```sql
-- diary_entries에 image_url 컬럼 추가
ALTER TABLE diary_entries ADD COLUMN image_url VARCHAR(1000);

-- 트리거로 동기화
CREATE OR REPLACE FUNCTION sync_image_url()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE diary_entries 
  SET image_url = NEW.image_url 
  WHERE id = NEW.diary_entry_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_image_url
AFTER INSERT OR UPDATE ON diary_images
FOR EACH ROW
EXECUTE FUNCTION sync_image_url();
```

**권장사항**: MVP 단계에서는 정규화 유지, 성능 이슈 발생 시에만 적용

---

#### 9.2.2 캐시 필드

**현재 구현**:
- `diary_images.image_url`: Supabase Storage URL 캐시
- 이점: Storage에서 URL 재생성 비용 절감
- 단점: URL 만료 시 재생성 필요

**유지보수 전략**:
```sql
-- URL 갱신 함수
CREATE OR REPLACE FUNCTION refresh_image_urls()
RETURNS void AS $$
BEGIN
  UPDATE diary_images
  SET image_url = generate_signed_url(storage_path)
  WHERE image_url IS NULL 
     OR created_at < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;
```

---

## 10. 성능 최적화 고려사항 (Performance Optimization Considerations)

### 10.1 쿼리 성능 목표

| 쿼리 유형 | 목표 응답 시간 | 최적화 전략 |
|----------|---------------|-------------|
| 캘린더 월별 조회 | < 300ms | 복합 인덱스 + JOIN 최소화 |
| 일기 상세 조회 | < 100ms | 인덱스 스캔 + 1:1 JOIN |
| 대화 히스토리 조회 | < 200ms | 정렬된 인덱스 |
| 일기 검색 (감정/키워드) | < 500ms | 부분 인덱스 + Full-text search |

### 10.2 최적화 기법

#### 10.2.1 Partial Index (부분 인덱스)

```sql
-- mood_tag가 있는 일기만 인덱싱
CREATE INDEX idx_diary_entries_mood 
ON diary_entries(mood_tag) 
WHERE mood_tag IS NOT NULL;

-- 활성 세션만 인덱싱
CREATE INDEX idx_chat_sessions_active 
ON chat_sessions(user_id, diary_date) 
WHERE status = 'active';
```

#### 10.2.2 Covering Index (커버링 인덱스)

```sql
-- 캘린더 조회용 커버링 인덱스 (선택적)
CREATE INDEX idx_diary_entries_calendar_covering 
ON diary_entries(user_id, entry_date) 
INCLUDE (id);
```

**이점**: 테이블 접근 없이 인덱스만으로 쿼리 해결

#### 10.2.3 BRIN Index (Block Range Index)

```sql
-- 시계열 데이터(created_at, entry_date)에 대한 범위 인덱스
-- 대용량 데이터 시 B-tree보다 효율적
CREATE INDEX idx_diary_entries_date_brin 
ON diary_entries USING BRIN (entry_date);
```

**적용 시점**: 일기 수 > 100만 건

#### 10.2.4 Materialized View (구체화 뷰)

**시나리오**: 월별 통계 대시보드

```sql
CREATE MATERIALIZED VIEW mv_monthly_diary_stats AS
SELECT 
  user_id,
  DATE_TRUNC('month', entry_date) AS month,
  COUNT(*) AS diary_count,
  COUNT(DISTINCT mood_tag) AS unique_moods
FROM diary_entries
GROUP BY user_id, DATE_TRUNC('month', entry_date);

CREATE UNIQUE INDEX ON mv_monthly_diary_stats(user_id, month);

-- 갱신 (일 1회)
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_monthly_diary_stats;
```

### 10.3 데이터 파티셔닝 전략 (미래 확장)

**적용 시점**: 일기 수 > 1,000만 건 또는 사용자 수 > 10만 명

**파티셔닝 방법**: Range Partitioning (날짜 기준)

```sql
-- diary_entries를 연도별로 파티셔닝
CREATE TABLE diary_entries (
  -- 기존 컬럼들...
) PARTITION BY RANGE (entry_date);

CREATE TABLE diary_entries_2025 
PARTITION OF diary_entries 
FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE diary_entries_2026 
PARTITION OF diary_entries 
FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
```

### 10.4 Connection Pooling

**Supabase 기본 설정**:
- Connection Pool: PgBouncer
- 권장 설정: Transaction Mode

**애플리케이션 레벨**:
```javascript
// Supabase 클라이언트 설정
const supabase = createClient(url, key, {
  db: {
    schema: 'public',
  },
  auth: {
    persistSession: true,
  },
  global: {
    headers: { 'x-connection-pooling': 'true' },
  },
});
```

### 10.5 EXPLAIN ANALYZE 예시

```sql
-- 캘린더 월별 조회 성능 분석
EXPLAIN ANALYZE
SELECT d.entry_date, d.id, i.image_url
FROM diary_entries d
INNER JOIN diary_images i ON d.id = i.diary_entry_id
WHERE d.user_id = 'xxx'
  AND d.entry_date >= '2025-01-01'
  AND d.entry_date < '2025-02-01'
ORDER BY d.entry_date ASC;

-- 예상 실행 계획:
-- Index Scan using idx_diary_entries_user_date on diary_entries d
--   Index Cond: ((user_id = 'xxx') AND (entry_date >= '2025-01-01') AND ...)
-- Nested Loop
--   -> Index Scan using idx_diary_images_entry on diary_images i
--        Index Cond: (diary_entry_id = d.id)
-- Execution Time: 45ms
```

---

## 11. Row Level Security (RLS) 정책

### 11.1 RLS 설계 원칙

- **기본 거부**: 명시적으로 허용하지 않으면 모든 접근 차단
- **사용자별 격리**: `user_id`를 통한 데이터 분리
- **읽기/쓰기 분리**: SELECT, INSERT, UPDATE, DELETE 별도 정책

### 11.2 테이블별 RLS 정책

#### 11.2.1 users

```sql
-- RLS 활성화
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 사용자는 본인 프로필만 조회 가능
CREATE POLICY select_own_profile ON users
FOR SELECT
USING (auth.uid() = id);

-- 사용자는 본인 프로필만 수정 가능
CREATE POLICY update_own_profile ON users
FOR UPDATE
USING (auth.uid() = id);

-- 신규 가입 시 자동 프로필 생성 (Supabase Auth 트리거에서 처리)
```

---

#### 11.2.2 chat_sessions

```sql
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

-- 사용자는 본인의 세션만 조회
CREATE POLICY select_own_sessions ON chat_sessions
FOR SELECT
USING (auth.uid() = user_id);

-- 사용자는 본인의 세션만 생성
CREATE POLICY insert_own_sessions ON chat_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 사용자는 본인의 세션만 수정
CREATE POLICY update_own_sessions ON chat_sessions
FOR UPDATE
USING (auth.uid() = user_id);

-- 사용자는 본인의 세션만 삭제
CREATE POLICY delete_own_sessions ON chat_sessions
FOR DELETE
USING (auth.uid() = user_id);
```

---

#### 11.2.3 chat_messages

```sql
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- 사용자는 본인의 세션에 속한 메시지만 조회
CREATE POLICY select_own_messages ON chat_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM chat_sessions
    WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = auth.uid()
  )
);

-- 사용자는 본인의 세션에만 메시지 추가
CREATE POLICY insert_own_messages ON chat_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM chat_sessions
    WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = auth.uid()
  )
);

-- 메시지는 수정 불가 (immutable)
-- UPDATE, DELETE 정책 없음
```

---

#### 11.2.4 diary_entries

```sql
ALTER TABLE diary_entries ENABLE ROW LEVEL SECURITY;

-- 사용자는 본인의 일기만 조회
CREATE POLICY select_own_diaries ON diary_entries
FOR SELECT
USING (auth.uid() = user_id);

-- 사용자는 본인의 일기만 생성
CREATE POLICY insert_own_diaries ON diary_entries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 사용자는 본인의 일기만 수정
CREATE POLICY update_own_diaries ON diary_entries
FOR UPDATE
USING (auth.uid() = user_id);

-- 사용자는 본인의 일기만 삭제
CREATE POLICY delete_own_diaries ON diary_entries
FOR DELETE
USING (auth.uid() = user_id);
```

---

#### 11.2.5 diary_images

```sql
ALTER TABLE diary_images ENABLE ROW LEVEL SECURITY;

-- 사용자는 본인의 일기에 속한 이미지만 조회
CREATE POLICY select_own_images ON diary_images
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM diary_entries
    WHERE diary_entries.id = diary_images.diary_entry_id
      AND diary_entries.user_id = auth.uid()
  )
);

-- 사용자는 본인의 일기에만 이미지 추가
CREATE POLICY insert_own_images ON diary_images
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM diary_entries
    WHERE diary_entries.id = diary_images.diary_entry_id
      AND diary_entries.user_id = auth.uid()
  )
);

-- 이미지 재생성 시 수정 허용
CREATE POLICY update_own_images ON diary_images
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM diary_entries
    WHERE diary_entries.id = diary_images.diary_entry_id
      AND diary_entries.user_id = auth.uid()
  )
);

-- 사용자는 본인의 이미지만 삭제
CREATE POLICY delete_own_images ON diary_images
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM diary_entries
    WHERE diary_entries.id = diary_images.diary_entry_id
      AND diary_entries.user_id = auth.uid()
  )
);
```

### 11.3 RLS 성능 최적화

**인덱스 추가**:
```sql
-- RLS 정책에서 사용되는 컬럼 인덱싱
CREATE INDEX idx_chat_sessions_user ON chat_sessions(user_id);
CREATE INDEX idx_diary_entries_user ON diary_entries(user_id);
```

**Note**: 복합 인덱스 `idx_diary_entries_user_date`가 이미 존재하므로 추가 인덱스 불필요

---

## 12. 마이그레이션 및 버전 관리 전략 (Migration and Versioning Strategy)

### 12.1 마이그레이션 도구

**Supabase 권장 도구**: Supabase CLI + SQL 마이그레이션

**구조**:
```
/migrations
  ├── 001_initial_schema.sql
  ├── 002_add_mood_tags.sql
  ├── 003_add_image_versioning.sql
  └── ...
```

### 12.2 초기 스키마 마이그레이션

**파일**: `migrations/001_initial_schema.sql`

```sql
-- ================================================
-- Migration: 001_initial_schema
-- Description: 초기 데이터베이스 스키마 생성
-- Date: 2025-01-29
-- ================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- Table: users
-- ================================================
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  display_name VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  preferences JSONB DEFAULT '{}'::jsonb,
  CONSTRAINT chk_users_email_format 
    CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY select_own_profile ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY update_own_profile ON users FOR UPDATE USING (auth.uid() = id);

-- ================================================
-- Table: chat_sessions
-- ================================================
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  diary_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_chat_sessions_status 
    CHECK (status IN ('active', 'completed', 'abandoned')),
  CONSTRAINT chk_chat_sessions_end_after_start 
    CHECK (ended_at IS NULL OR ended_at >= started_at)
);

-- Indexes
CREATE INDEX idx_chat_sessions_user_date ON chat_sessions(user_id, diary_date);
CREATE INDEX idx_chat_sessions_user_status ON chat_sessions(user_id, status);

-- RLS
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY select_own_sessions ON chat_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_sessions ON chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_sessions ON chat_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_own_sessions ON chat_sessions FOR DELETE USING (auth.uid() = user_id);

-- ================================================
-- Table: chat_messages
-- ================================================
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,
  content TEXT NOT NULL,
  sequence_number INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_chat_messages_role CHECK (role IN ('user', 'assistant')),
  CONSTRAINT chk_chat_messages_seq_positive CHECK (sequence_number > 0),
  CONSTRAINT uk_chat_messages_session_seq UNIQUE (session_id, sequence_number)
);

-- Indexes
CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);

-- RLS
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY select_own_messages ON chat_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM chat_sessions WHERE id = session_id AND user_id = auth.uid())
);
CREATE POLICY insert_own_messages ON chat_messages FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM chat_sessions WHERE id = session_id AND user_id = auth.uid())
);

-- ================================================
-- Table: diary_entries
-- ================================================
CREATE TABLE diary_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE SET NULL,
  entry_date DATE NOT NULL,
  generated_text TEXT NOT NULL,
  edited_text TEXT,
  mood_tag VARCHAR(50),
  is_edited BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CONSTRAINT uk_diary_entries_user_date UNIQUE (user_id, entry_date),
  CONSTRAINT chk_diary_entries_generated_text_length CHECK (LENGTH(generated_text) >= 10)
);

-- Indexes
CREATE INDEX idx_diary_entries_user ON diary_entries(user_id);
CREATE INDEX idx_diary_entries_date ON diary_entries(entry_date);
CREATE INDEX idx_diary_entries_mood ON diary_entries(mood_tag) WHERE mood_tag IS NOT NULL;

-- RLS
ALTER TABLE diary_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY select_own_diaries ON diary_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_diaries ON diary_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_diaries ON diary_entries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_own_diaries ON diary_entries FOR DELETE USING (auth.uid() = user_id);

-- ================================================
-- Table: diary_images
-- ================================================
CREATE TABLE diary_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_entry_id UUID NOT NULL REFERENCES diary_entries(id) ON DELETE CASCADE,
  storage_path VARCHAR(500) NOT NULL UNIQUE,
  image_url VARCHAR(1000),
  generation_prompt TEXT,
  generation_model VARCHAR(100),
  generation_version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  CONSTRAINT uk_diary_images_entry UNIQUE (diary_entry_id),
  CONSTRAINT chk_diary_images_version_positive CHECK (generation_version > 0)
);

-- RLS
ALTER TABLE diary_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY select_own_images ON diary_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM diary_entries WHERE id = diary_entry_id AND user_id = auth.uid())
);
CREATE POLICY insert_own_images ON diary_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM diary_entries WHERE id = diary_entry_id AND user_id = auth.uid())
);
CREATE POLICY update_own_images ON diary_images FOR UPDATE USING (
  EXISTS (SELECT 1 FROM diary_entries WHERE id = diary_entry_id AND user_id = auth.uid())
);
CREATE POLICY delete_own_images ON diary_images FOR DELETE USING (
  EXISTS (SELECT 1 FROM diary_entries WHERE id = diary_entry_id AND user_id = auth.uid())
);

-- ================================================
-- Triggers for updated_at
-- ================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_chat_sessions_updated_at
BEFORE UPDATE ON chat_sessions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_diary_entries_updated_at
BEFORE UPDATE ON diary_entries
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- Migration Complete
-- ================================================
```

### 12.3 마이그레이션 실행 방법

```bash
# Supabase CLI를 통한 마이그레이션 실행
supabase migration new initial_schema
supabase db push

# 또는 Supabase Studio에서 SQL Editor로 직접 실행
```

### 12.4 롤백 전략

**파일**: `migrations/001_initial_schema_rollback.sql`

```sql
-- ================================================
-- Rollback: 001_initial_schema
-- ================================================

DROP TRIGGER IF EXISTS trg_diary_entries_updated_at ON diary_entries;
DROP TRIGGER IF EXISTS trg_chat_sessions_updated_at ON chat_sessions;
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
DROP FUNCTION IF EXISTS update_updated_at_column();

DROP TABLE IF EXISTS diary_images CASCADE;
DROP TABLE IF EXISTS diary_entries CASCADE;
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS chat_sessions CASCADE;
DROP TABLE IF EXISTS users CASCADE;
```

### 12.5 스키마 버전 관리

**테이블**: `schema_migrations` (Supabase 자동 생성)

```sql
-- Supabase가 자동으로 관리하는 마이그레이션 히스토리
SELECT * FROM supabase_migrations.schema_migrations;
```

### 12.6 향후 마이그레이션 예시

**파일**: `migrations/002_add_mood_tags.sql`

```sql
-- ================================================
-- Migration: 002_add_mood_tags
-- Description: 감정 태그 기능 추가
-- Date: 2025-02-15
-- ================================================

-- mood_tag 제약 조건 추가
ALTER TABLE diary_entries DROP CONSTRAINT IF EXISTS chk_diary_entries_mood_tag;
ALTER TABLE diary_entries ADD CONSTRAINT chk_diary_entries_mood_tag
CHECK (mood_tag IS NULL OR mood_tag IN ('기쁨', '우울', '평온', '불안', '흥분', '분노', '슬픔', '그리움'));

-- 인덱스 추가 (이미 존재하면 스킵)
CREATE INDEX IF NOT EXISTS idx_diary_entries_mood 
ON diary_entries(mood_tag) 
WHERE mood_tag IS NOT NULL;
```

---

## 13. 데이터 백업 및 복구 전략

### 13.1 Supabase 자동 백업

- **백업 주기**: 매일 자동 백업 (Supabase Pro 플랜)
- **보관 기간**: 30일
- **복구 방법**: Supabase Dashboard에서 Point-in-Time Recovery

### 13.2 수동 백업

```bash
# PostgreSQL dump
pg_dump -h db.xxx.supabase.co -U postgres -d postgres > backup_$(date +%Y%m%d).sql

# 특정 테이블만 백업
pg_dump -h db.xxx.supabase.co -U postgres -d postgres -t diary_entries -t diary_images > diary_backup.sql
```

### 13.3 데이터 내보내기 (사용자 요청)

```sql
-- 사용자별 모든 데이터 내보내기 (GDPR 준수)
COPY (
  SELECT 
    'diary_entries' AS table_name,
    row_to_json(d.*) AS data
  FROM diary_entries d
  WHERE user_id = 'xxx'
  UNION ALL
  SELECT 
    'chat_sessions' AS table_name,
    row_to_json(cs.*) AS data
  FROM chat_sessions cs
  WHERE user_id = 'xxx'
  -- ... 다른 테이블들
) TO '/tmp/user_data.json';
```

---

## 14. 모니터링 및 유지보수

### 14.1 성능 모니터링 쿼리

```sql
-- 가장 느린 쿼리 찾기
SELECT 
  query,
  calls,
  total_exec_time,
  mean_exec_time,
  max_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- 테이블 크기 확인
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- 인덱스 사용률 확인
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

### 14.2 정기 유지보수 작업

```sql
-- 테이블 통계 업데이트 (주 1회)
ANALYZE diary_entries;
ANALYZE chat_sessions;
ANALYZE chat_messages;

-- Vacuum (월 1회)
VACUUM ANALYZE diary_entries;

-- 오래된 세션 정리 (6개월 이상)
DELETE FROM chat_sessions 
WHERE status = 'abandoned' 
  AND created_at < NOW() - INTERVAL '6 months';
```

---

## 15. 결론 및 권장사항

### 15.1 설계 요약

본 ERD는 다음 핵심 원칙을 바탕으로 설계되었습니다:

1. **데이터 무결성**: 외래 키, 제약 조건, RLS를 통한 강력한 무결성 보장
2. **성능 최적화**: 캘린더 조회 및 일기 상세 보기에 최적화된 인덱스 전략
3. **확장성**: 파티셔닝 및 구체화 뷰를 통한 미래 확장 준비
4. **프라이버시**: Row Level Security로 사용자별 데이터 완전 격리
5. **유지보수성**: 명확한 마이그레이션 전략 및 버전 관리

### 15.2 즉시 구현 항목 (MVP)

- ✅ 5개 핵심 테이블 생성
- ✅ 기본 인덱스 및 제약 조건
- ✅ RLS 정책 설정
- ✅ `updated_at` 자동 업데이트 트리거

### 15.3 향후 확장 고려사항

**Phase 2 (MVP 후 3개월)**:
- 감정 태그 열거형 제약 강화
- Full-text search 인덱스 추가
- 월별 통계 Materialized View

**Phase 3 (MVP 후 6개월)**:
- 데이터 파티셔닝 (1,000만 건 이상 시)
- 읽기 전용 replica 구성
- 캐시 레이어 (Redis) 추가

### 15.4 보안 체크리스트

- [x] RLS 활성화 및 정책 설정
- [x] 모든 외래 키에 CASCADE/SET NULL 정의
- [x] 이메일 형식 검증
- [x] 날짜 범위 검증
- [ ] 정기 보안 감사 (분기별)
- [ ] 사용자 데이터 내보내기 API 구현 (GDPR)

### 15.5 최종 권장사항

1. **초기 구현**: 정규화된 스키마로 시작, 성능 이슈 발생 시에만 비정규화
2. **모니터링**: Supabase Dashboard + `pg_stat_statements`로 성능 추적
3. **백업**: 자동 백업 활성화 + 주요 릴리스 전 수동 백업
4. **테스트**: 대용량 데이터(1만 건)로 캘린더 조회 성능 검증
5. **문서화**: 스키마 변경 시 ERD 및 마이그레이션 문서 업데이트

---

**문서 버전**: 1.0  
**작성일**: 2025-01-29  
**다음 리뷰 예정일**: MVP 런칭 후 1개월