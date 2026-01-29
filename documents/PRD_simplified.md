# 간소화 버전 - PRD (Product Requirements Document)

## 1. 제품 개요

**목표**: 3시간 내 구현 가능한 핵심 기능 일기 서비스

**핵심 기능**:
- ✓ LLM 챗봇 대화
- ✓ 일기 자동 생성
- ✓ 이미지 자동 생성 (DALL-E)
- ✓ 캘린더 대시보드
- ✓ Supabase 저장

**제거된 기능**:
- ✗ 로그인/인증 (단일 사용자)
- ✗ 일기 편집
- ✗ 감정 태깅
- ✗ 검색/필터링

## 2. 핵심 기능 상세

### 2.1 AI 챗봇 대화

**흐름**:
1. 사용자가 "오늘의 일기 쓰기" 클릭
2. 새 세션 생성 (chat_sessions)
3. AI가 첫 질문: "오늘 하루 어떠셨어요?"
4. 사용자 응답 → AI 후속 질문 (3~10회 반복)
5. "대화 종료" 클릭

**기술 구현**:
- OpenAI GPT-4 Mini 또는 Anthropic Claude Haiku
- 시스템 프롬프트:
  ```
  You are a friendly diary assistant. Ask thoughtful questions about the user's day.
  Keep questions short and empathetic.
  ```

### 2.2 일기 자동 생성

**흐름**:
1. 대화 종료 시, 전체 대화 내용을 LLM에 전달
2. LLM이 1인칭 산문 형식의 일기로 변환
3. 생성된 텍스트를 임시 저장

**프롬프트 예시**:
```
다음 대화를 바탕으로 일기 형식의 글을 작성해주세요.
1인칭 시점으로 작성하고, 감정과 사건을 자연스럽게 서술하세요.

대화:
User: 오늘 회사에서 발표했어요.
AI: 어떻게 진행되었나요?
User: 긴장했지만 잘 마쳤어요.

일기:
```

### 2.3 이미지 생성 (DALL-E)

**흐름**:
1. 일기 텍스트를 기반으로 이미지 프롬프트 생성
2. DALL-E API 호출
3. 생성된 이미지 URL 저장

**프롬프트 변환 예시**:
```
일기 내용:
"오늘은 회사에서 프로젝트 발표가 있었다. 긴장했지만..."

이미지 프롬프트:
"A watercolor illustration of a person presenting at an office,
warm colors, calm atmosphere, minimalist style"
```

**기술 구현**:
- DALL-E 3 API
- 1024x1024 크기
- 스타일 일관성을 위해 프롬프트에 "watercolor illustration" 등 스타일 키워드 고정

### 2.4 캘린더 대시보드

**기능**:
- 월간 캘린더 그리드
- 일기가 있는 날짜: 생성된 이미지 썸네일 표시
- 썸네일 클릭: 일기 상세 보기 (간단한 모달)

**기술 구현**:
- `react-calendar` 라이브러리
- Supabase에서 현재 월의 일기 목록 쿼리:
  ```sql
  SELECT diary_date, image_url, diary_text
  FROM diaries
  WHERE diary_date >= '2025-01-01' AND diary_date < '2025-02-01'
  ```

## 3. 기술 스택

### 3.1 프론트엔드
- **Framework**: Vite + React
- **라우팅**: React Router
- **스타일링**: Tailwind CSS
- **캘린더**: react-calendar
- **상태 관리**: React Context 또는 Zustand

### 3.2 백엔드
- **Supabase**:
  - Database: 3개 테이블 (chat_sessions, chat_messages, diaries)
  - Anonymous key 사용

### 3.3 AI
- **LLM**: OpenAI GPT-4 Mini (대화 + 일기 생성)
- **이미지**: DALL-E 3

### 3.4 배포
- **Vercel** 또는 **Netlify**

## 4. 개발 순서 (3시간)

### Step 1: 프로젝트 세팅 (30분)
1. Vite + React 프로젝트 생성
2. React Router, Tailwind CSS 설정
3. Supabase 프로젝트 생성 및 테이블 생성
4. OpenAI API 키 발급
5. 환경 변수 설정

### Step 2: 캘린더 페이지 (30분)
1. react-calendar 설치 및 기본 UI
2. Supabase에서 일기 목록 불러오기
3. 썸네일 표시 로직
4. "새 일기 쓰기" 버튼

### Step 3: 채팅 페이지 (45분)
1. 대화 UI 구현
2. OpenAI API 연동 (챗봇)
3. Supabase에 메시지 저장
4. "대화 종료" 버튼 및 로딩 처리

### Step 4: 일기/이미지 생성 (45분)
1. 대화 → 일기 변환 (LLM)
2. 일기 → 이미지 프롬프트 변환 (LLM)
3. DALL-E API 연동
4. 생성 결과를 preview 페이지로 전달

### Step 5: 미리보기 및 저장 (30분)
1. 미리보기 UI
2. Supabase에 일기 저장
3. 캘린더로 리다이렉트
4. 테스트 및 배포

## 5. 코드 예시

### 5.1 일기 생성 함수

```javascript
// diaryGenerator.js
import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.VITE_OPENAI_API_KEY });

export async function generateDiary(messages) {
  const conversation = messages
    .map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`)
    .join('\n');

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: '다음 대화를 바탕으로 일기 형식의 글을 작성해주세요. 1인칭 시점, 자연스러운 산문체로 작성하세요.'
      },
      {
        role: 'user',
        content: `대화:\n${conversation}\n\n일기:`
      }
    ]
  });

  return response.choices[0].message.content;
}
```

### 5.2 이미지 생성 함수

```javascript
// imageGenerator.js
import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.VITE_OPENAI_API_KEY });

export async function generateImagePrompt(diaryText) {
  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: '일기 내용을 읽고, 이미지 생성 프롬프트를 영문으로 작성해주세요. 수채화 일러스트 스타일로 작성하세요.'
      },
      {
        role: 'user',
        content: diaryText
      }
    ]
  });

  const prompt = response.choices[0].message.content;
  return generateImage(prompt);
}

async function generateImage(prompt) {
  const response = await client.images.generate({
    model: 'dall-e-3',
    prompt: `${prompt}, watercolor illustration style, warm colors, minimalist`,
    size: '1024x1024',
    n: 1
  });

  return response.data[0].url;
}
```

### 5.3 대화 종료 핸들러

```javascript
// ChatPage.jsx
async function handleEndChat() {
  setLoading(true);

  try {
    // 1. 일기 생성
    const diaryText = await generateDiary(messages);

    // 2. 이미지 생성
    const imageUrl = await generateImagePrompt(diaryText);

    // 3. 미리보기로 이동
    navigate('/preview', {
      state: {
        sessionId: currentSessionId,
        diaryText,
        imageUrl,
        date: new Date().toISOString().split('T')[0]
      }
    });
  } catch (error) {
    console.error(error);
    alert('일기 생성에 실패했습니다.');
  } finally {
    setLoading(false);
  }
}
```

### 5.4 저장 함수

```javascript
// PreviewPage.jsx
async function handleSave() {
  const { sessionId, diaryText, imageUrl, date } = location.state;

  // Supabase에 저장
  await supabase.from('diaries').insert({
    session_id: sessionId,
    diary_date: date,
    diary_text: diaryText,
    image_url: imageUrl
  });

  // 세션 완료 처리
  await supabase
    .from('chat_sessions')
    .update({ status: 'completed' })
    .eq('id', sessionId);

  // 캘린더로 이동
  navigate('/');
}
```

### 5.5 캘린더 컴포넌트

```javascript
// CalendarPage.jsx
import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import { supabase } from './supabaseClient';

function CalendarPage() {
  const [diaries, setDiaries] = useState([]);

  useEffect(() => {
    loadDiaries();
  }, []);

  async function loadDiaries() {
    const { data } = await supabase
      .from('diaries')
      .select('*')
      .order('diary_date', { ascending: false });
    setDiaries(data || []);
  }

  function getTileContent({ date }) {
    const dateStr = date.toISOString().split('T')[0];
    const diary = diaries.find(d => d.diary_date === dateStr);

    if (diary?.image_url) {
      return (
        <img
          src={diary.image_url}
          alt="diary"
          className="w-full h-20 object-cover rounded"
        />
      );
    }
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My Diary</h1>

      <Calendar
        tileContent={getTileContent}
        className="rounded-lg shadow-lg"
      />

      <button
        onClick={() => navigate('/chat')}
        className="fixed bottom-8 right-8 bg-blue-500 text-white px-6 py-3 rounded-full shadow-lg"
      >
        + 오늘의 일기 쓰기
      </button>
    </div>
  );
}
```

## 6. 환경 변수

```bash
# .env
VITE_OPENAI_API_KEY=sk-...
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

## 7. 예상 비용

**OpenAI**:
- GPT-4 Mini: $0.15/1M input tokens, $0.60/1M output tokens
- DALL-E 3: $0.04/이미지 (1024x1024)
- 일 1회 사용 시: ~$0.05/일 (~$1.5/월)

**Supabase**:
- 무료 티어: 500MB DB, 1GB Storage
- 개인용으로 충분

## 8. 주의사항

**보안**:
- API 키를 클라이언트에 노출하지 않으려면 서버리스 함수 사용 권장
- 간단한 프로토타입에서는 환경 변수 사용

**제한사항**:
- 단일 사용자만 사용 가능
- 일기 편집 불가 (자동 생성만)
- 이미지 재생성 불가

## 9. 성공 기준

**3시간 내 완성 조건**:
- ✓ 캘린더에서 날짜별 썸네일 확인
- ✓ 채팅으로 대화 진행
- ✓ 일기 자동 생성
- ✓ 이미지 자동 생성
- ✓ Supabase에 저장
- ✓ 페이지 새로고침 시 데이터 유지

## 10. 향후 확장

1. 로그인 기능 추가
2. 일기 편집 기능
3. 이미지 재생성
4. 감정 태그
5. 검색/필터링
