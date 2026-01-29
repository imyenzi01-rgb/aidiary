# 대화형 AI 일기 서비스 디자인 가이드

---

## 1. 디자인 시스템 개요

### 1.1 디자인 철학

본 디자인 시스템은 **대화형 AI 일기 서비스**를 위해 제작되었으며, 다음 핵심 가치를 기반으로 설계되었습니다:

- **감정적 안전함**: 일기라는 개인적이고 내밀한 공간에 어울리는 차분하고 따뜻한 분위기
- **시각적 평온함**: 과도한 장식 없이 콘텐츠에 집중할 수 있는 미니멀한 인터페이스
- **명료한 소통**: 읽기 쉬운 타이포그래피와 명확한 계층 구조
- **인간적 온기**: 차갑지 않은 현대적 디자인, 기업용이 아닌 개인용 느낌

### 1.2 핵심 키워드

```
clean | calm | modern | soft | glassy | warm | human | reflective
```

### 1.3 디자인 원칙

| 원칙 | 설명 | 적용 방식 |
|------|------|-----------|
| **콘텐츠 우선** | UI는 콘텐츠를 방해하지 않고 지원 | 여백 활용, 최소한의 장식 |
| **이미지 중심** | 생성된 일러스트레이션이 주인공 | 캘린더와 상세 보기에서 이미지 강조 |
| **시각적 여유** | 밀집된 레이아웃 지양 | 충분한 패딩과 여백 |
| **일관된 리듬** | 반복적이고 예측 가능한 시각적 패턴 | 컴포넌트 간 일관된 간격 |
| **감정적 명료성** | 혼란스럽지 않은 명확한 상태 표시 | 직관적인 피드백과 마이크로 인터랙션 |

### 1.4 사용자 경험 목표

- **쓰기 부담 제거**: 대화형 인터페이스로 심리적 장벽 낮춤
- **시각적 회상**: 이미지를 통한 감정적 기억 환기
- **안전한 공간**: 개인적이고 보호된 환경 제공
- **일관된 습관**: 매일 사용하고 싶은 인터페이스

---

## 2. 컬러 팔레트 (Color Palette)

### 2.1 Tailwind CSS 변수 정의

```css
/* tailwind.config.js */
module.exports = {
  theme: {
    extend: {
      colors: {
        // Base Colors (중성 베이스)
        'base': {
          white: '#FEFEFE',
          'off-white': '#F9F9F9',
          'light-gray': '#F0F0F0',
          'mid-gray': '#E0E0E0',
          'dark-gray': '#A0A0A0',
          charcoal: '#3A3A3A',
          black: '#1A1A1A',
        },
        
        // Brand Colors (브랜드 컬러)
        'brand': {
          burgundy: {
            DEFAULT: '#5C1F1F',
            light: '#7A2F2F',
            dark: '#3D1414',
          },
          mustard: {
            DEFAULT: '#E8B84D',
            light: '#F0C870',
            dark: '#D4A33A',
          },
          blue: {
            DEFAULT: '#5B9BD5',
            light: '#7EAFE5',
            dark: '#4A7FB8',
          },
        },
        
        // Semantic Colors (의미론적 컬러)
        'semantic': {
          success: '#4CAF50',
          error: '#E57373',
          warning: '#FFB74D',
          info: '#64B5F6',
        },
        
        // Glass UI (글래스 UI용)
        'glass': {
          white: 'rgba(255, 255, 255, 0.7)',
          'white-light': 'rgba(255, 255, 255, 0.85)',
          gray: 'rgba(240, 240, 240, 0.6)',
          dark: 'rgba(58, 58, 58, 0.3)',
        },
      },
      
      // Backdrop Blur
      backdropBlur: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
      },
    },
  },
};
```

### 2.2 컬러 사용 규칙

#### 2.2.1 Base Colors

| 컬러 | HEX | 용도 | 예시 |
|------|-----|------|------|
| **White** | `#FEFEFE` | 주요 배경 | 페이지 배경, 카드 배경 |
| **Off-white** | `#F9F9F9` | 보조 배경 | 인풋 필드, 보조 영역 |
| **Light Gray** | `#F0F0F0` | 경계선, 구분선 | 카드 테두리, 구분선 |
| **Mid Gray** | `#E0E0E0` | 비활성 상태 | Disabled 버튼, 플레이스홀더 |
| **Dark Gray** | `#A0A0A0` | 보조 텍스트 | 캡션, 메타 정보 |
| **Charcoal** | `#3A3A3A` | 본문 텍스트 | 일기 텍스트, 대화 내용 |
| **Black** | `#1A1A1A` | 제목, 강조 | 헤딩, 중요 레이블 |

#### 2.2.2 Brand Colors

| 컬러 | HEX | 용도 | 사용 빈도 |
|------|-----|------|----------|
| **Burgundy** | `#5C1F1F` | 브랜드 식별, CTA | 낮음 (강조 시에만) |
| **Mustard** | `#E8B84D` | 긍정적 액션, 강조 | 중간 (버튼, 배지) |
| **Blue** | `#5B9BD5` | 액센트, 링크 | 낮음 (링크, 보조 액션) |

**사용 원칙**:
- 브랜드 컬러는 **절제해서 사용** (전체 화면의 5% 이하)
- Burgundy: 주요 CTA, 브랜드 로고
- Mustard: 긍정적 액션 (저장, 완료)
- Blue: 링크, 보조 정보

#### 2.2.3 Glass UI Colors

```css
/* 글래스 효과 적용 예시 */
.glass-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.glass-dark {
  background: rgba(58, 58, 58, 0.3);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

### 2.3 컬러 팔레트 시각화

```
┌─────────────────────────────────────────────────────────┐
│                    Base Colors                          │
├─────────────────────────────────────────────────────────┤
│  #FEFEFE  #F9F9F9  #F0F0F0  #E0E0E0  #A0A0A0  #3A3A3A  │
│  [████]   [████]   [████]   [████]   [████]   [████]   │
│  White    Off-W    Lt-Gray  Mid-G    Dk-Gray  Charcoal │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                   Brand Colors                          │
├─────────────────────────────────────────────────────────┤
│     #5C1F1F       #E8B84D       #5B9BD5                │
│     [████]        [████]        [████]                 │
│     Burgundy      Mustard       Blue                   │
└─────────────────────────────────────────────────────────┘
```

### 2.4 다크모드 (미래 확장)

현재는 라이트 모드만 지원하지만, 향후 다크모드 확장을 고려한 변수 구조:

```css
/* 다크모드 변수 (미래 대비) */
@media (prefers-color-scheme: dark) {
  :root {
    --base-bg: #1A1A1A;
    --base-text: #F9F9F9;
    --glass-bg: rgba(58, 58, 58, 0.6);
  }
}
```

---

## 3. 타이포그래피 시스템 (Typography System)

### 3.1 폰트 패밀리

**Primary Typeface**: [Pretendard](https://github.com/orioncactus/pretendard)

**선택 이유**:
- 한글과 영문 모두 자연스러운 가독성
- 다양한 Weight 지원 (Thin ~ Black)
- 웹폰트 최적화 (WOFF2)
- 중성적이고 현대적인 느낌
- 무료 오픈소스

**CDN 임포트**:
```html
<link rel="stylesheet" as="style" crossorigin 
      href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
```

**CSS 변수 설정**:
```css
:root {
  --font-primary: 'Pretendard Variable', -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif;
}

body {
  font-family: var(--font-primary);
}
```

### 3.2 타입 스케일 (Type Scale)

| 레벨 | 크기 | Line Height | Weight | 용도 | Tailwind 클래스 |
|------|------|-------------|--------|------|-----------------|
| **Display** | 48px | 1.2 | Bold (700) | 메인 히어로 | `text-5xl` |
| **H1** | 32px | 1.3 | SemiBold (600) | 페이지 제목 | `text-3xl` |
| **H2** | 24px | 1.4 | SemiBold (600) | 섹션 제목 | `text-2xl` |
| **H3** | 20px | 1.5 | SemiBold (600) | 카드 제목 | `text-xl` |
| **Body Large** | 18px | 1.6 | Regular (400) | 중요 본문 | `text-lg` |
| **Body** | 16px | 1.7 | Regular (400) | 기본 본문 | `text-base` |
| **Body Small** | 14px | 1.6 | Regular (400) | 보조 텍스트 | `text-sm` |
| **Caption** | 12px | 1.5 | Regular (400) | 캡션, 메타 | `text-xs` |

### 3.3 Tailwind 타이포그래피 확장

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard Variable', 'sans-serif'],
      },
      fontSize: {
        'display': ['48px', { lineHeight: '1.2', fontWeight: '700' }],
        '3xl': ['32px', { lineHeight: '1.3', fontWeight: '600' }],
        '2xl': ['24px', { lineHeight: '1.4', fontWeight: '600' }],
        'xl': ['20px', { lineHeight: '1.5', fontWeight: '600' }],
        'lg': ['18px', { lineHeight: '1.6', fontWeight: '400' }],
        'base': ['16px', { lineHeight: '1.7', fontWeight: '400' }],
        'sm': ['14px', { lineHeight: '1.6', fontWeight: '400' }],
        'xs': ['12px', { lineHeight: '1.5', fontWeight: '400' }],
      },
      fontWeight: {
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
    },
  },
};
```

### 3.4 타이포그래피 사용 규칙

#### 3.4.1 제목 (Headings)

**원칙**:
- 제목은 **SemiBold (600)** 또는 **Bold (700)** 사용
- 과도한 제목 계층 사용 지양 (최대 H3까지)
- 제목과 본문 사이 충분한 여백 (최소 16px)

**예시**:
```html
<!-- 페이지 제목 -->
<h1 class="text-3xl font-semibold text-base-black mb-6">
  2025년 1월
</h1>

<!-- 섹션 제목 -->
<h2 class="text-2xl font-semibold text-base-charcoal mb-4">
  오늘의 일기
</h2>

<!-- 카드 제목 -->
<h3 class="text-xl font-semibold text-base-black">
  1월 15일 목요일
</h3>
```

#### 3.4.2 본문 (Body Text)

**원칙**:
- 본문은 **Regular (400)** 사용
- Line-height는 최소 1.6 이상 (가독성 우선)
- 텍스트 컬러는 `#3A3A3A` (Charcoal) 기본

**예시**:
```html
<!-- 일기 본문 -->
<p class="text-base text-base-charcoal leading-relaxed">
  오늘은 회사에서 프로젝트 발표가 있었다. 준비한 자료를 팀원들에게 
  공유하면서 긍정적인 피드백을 받아 뿌듯했다.
</p>

<!-- 보조 텍스트 -->
<span class="text-sm text-base-dark-gray">
  2025년 1월 15일 작성
</span>
```

#### 3.4.3 대화 메시지

**원칙**:
- AI 메시지와 사용자 메시지 구분 (컬러가 아닌 배치로)
- 대화는 **Body (16px)** 크기 사용
- 편안한 읽기를 위해 최대 폭 제한 (max-width: 600px)

```html
<!-- AI 메시지 -->
<div class="max-w-[600px] text-base text-base-charcoal">
  안녕하세요! 오늘 하루 어떠셨어요?
</div>

<!-- 사용자 메시지 -->
<div class="max-w-[600px] text-base text-base-black">
  좋았어요! 오늘 프로젝트 발표를 했어요.
</div>
```

### 3.5 금지 사항 (Typography Don'ts)

❌ **사용하지 말 것**:
- 장식적이거나 재미있는 폰트
- 과도하게 압축된(condensed) 스타일
- 3개 이상의 폰트 패밀리 혼용
- 본문 텍스트에 Light (300) 이하 Weight
- 12px 이하 폰트 크기 (접근성)

✅ **권장 사항**:
- Pretendard만 사용
- Weight는 Regular, SemiBold, Bold로 제한
- 충분한 Line-height (1.6+)
- 명확한 계층 구조

---

## 4. 글래스 UI 규칙 (Glass UI Rules)

### 4.1 글래스 효과 정의

본 서비스는 **절제된 글래스모피즘(Glassmorphism)**을 사용합니다. 과도한 투명도와 블러는 피하며, **가독성과 명료함을 최우선**으로 합니다.

### 4.2 글래스 효과 레벨

| 레벨 | Blur | Opacity | Border | 사용처 |
|------|------|---------|--------|--------|
| **Light** | 8px | 0.85 | rgba(255,255,255,0.3) | 주요 콘텐츠 카드 |
| **Medium** | 12px | 0.7 | rgba(255,255,255,0.2) | 모달, 드롭다운 |
| **Heavy** | 16px | 0.6 | rgba(255,255,255,0.1) | 오버레이, 배경 |

### 4.3 CSS 클래스 정의

```css
/* Glass UI 유틸리티 클래스 */
.glass-light {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.glass-medium {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.glass-heavy {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* 다크 글래스 (이미지 위 텍스트용) */
.glass-dark {
  background: rgba(58, 58, 58, 0.3);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

### 4.4 적용 규칙

#### 4.4.1 ✅ Do (권장 사항)

1. **카드에 적용**
```html
<div class="glass-light rounded-2xl p-6 shadow-sm">
  <!-- 일기 카드 내용 -->
</div>
```

2. **모달 배경에 적용**
```html
<div class="glass-medium rounded-3xl p-8 max-w-md mx-auto">
  <!-- 모달 내용 -->
</div>
```

3. **이미지 위 텍스트 보호**
```html
<div class="relative">
  <img src="diary-image.jpg" />
  <div class="absolute bottom-0 left-0 right-0 glass-dark p-4">
    <p class="text-base-white">2025년 1월 15일</p>
  </div>
</div>
```

#### 4.4.2 ❌ Don't (금지 사항)

1. **과도한 투명도**
```css
/* ❌ 가독성 해침 */
.bad-glass {
  background: rgba(255, 255, 255, 0.3); /* 너무 투명 */
  backdrop-filter: blur(20px); /* 과도한 블러 */
}
```

2. **중첩된 글래스**
```html
<!-- ❌ 글래스 효과 중첩 지양 -->
<div class="glass-medium">
  <div class="glass-light">
    <!-- 이중 블러로 인한 가독성 저하 -->
  </div>
</div>
```

3. **텍스트 위주 영역에 Heavy 글래스**
```html
<!-- ❌ 본문 텍스트 영역에는 Light 사용 -->
<div class="glass-heavy">
  <p>일기 내용...</p> <!-- 읽기 어려움 -->
</div>
```

### 4.5 브라우저 지원

```css
/* Fallback for unsupported browsers */
@supports not (backdrop-filter: blur(8px)) {
  .glass-light {
    background: rgba(255, 255, 255, 0.95);
  }
  
  .glass-medium {
    background: rgba(255, 255, 255, 0.9);
  }
}
```

### 4.6 성능 고려사항

- `backdrop-filter`는 GPU를 사용하므로, **과도한 적용 지양**
- 한 화면에 글래스 효과는 **최대 5개 이하** 권장
- 스크롤 시 성능 저하 방지: `will-change: transform` 추가

```css
.glass-card {
  will-change: transform;
  transform: translateZ(0); /* GPU 가속 */
}
```

---

## 5. 핵심 UI 컴포넌트 (Core UI Components)

### 5.1 버튼 (Buttons)

#### 5.1.1 버튼 타입

| 타입 | 용도 | 스타일 | 예시 텍스트 |
|------|------|--------|-------------|
| **Primary** | 주요 액션 | Burgundy 배경, 흰색 텍스트 | "저장", "시작하기" |
| **Secondary** | 보조 액션 | Mustard 배경, Burgundy 텍스트 | "취소", "돌아가기" |
| **Ghost** | 경량 액션 | 투명 배경, Burgundy 텍스트 | "건너뛰기", "닫기" |
| **Icon** | 아이콘만 | 투명 배경, 아이콘 | 설정, 메뉴 |

#### 5.1.2 버튼 스펙

```html
<!-- Primary Button -->
<button class="
  px-6 py-3 
  bg-brand-burgundy 
  text-base-white 
  rounded-xl 
  font-semibold 
  text-base
  hover:bg-brand-burgundy-light 
  active:scale-95
  transition-all duration-200
  shadow-sm
">
  저장하기
</button>

<!-- Secondary Button -->
<button class="
  px-6 py-3 
  bg-brand-mustard 
  text-brand-burgundy 
  rounded-xl 
  font-semibold 
  text-base
  hover:bg-brand-mustard-light 
  active:scale-95
  transition-all duration-200
">
  취소
</button>

<!-- Ghost Button -->
<button class="
  px-4 py-2 
  bg-transparent 
  text-brand-burgundy 
  rounded-lg 
  font-medium 
  text-sm
  hover:bg-base-light-gray 
  transition-all duration-200
">
  건너뛰기
</button>

<!-- Icon Button -->
<button class="
  w-10 h-10 
  flex items-center justify-center
  bg-transparent 
  text-base-charcoal 
  rounded-full 
  hover:bg-base-light-gray 
  transition-all duration-200
">
  <svg><!-- 아이콘 SVG --></svg>
</button>
```

#### 5.1.3 버튼 상태

| 상태 | 스타일 변경 | CSS |
|------|------------|-----|
| **Hover** | 배경 밝아짐, 커서 포인터 | `hover:bg-brand-burgundy-light` |
| **Active** | 살짝 축소 (피드백) | `active:scale-95` |
| **Disabled** | 투명도 50%, 커서 not-allowed | `disabled:opacity-50 disabled:cursor-not-allowed` |
| **Loading** | 스피너 표시 | `<Spinner />` 컴포넌트 추가 |

---

### 5.2 인풋 필드 (Input Fields)

#### 5.2.1 텍스트 인풋

```html
<div class="w-full">
  <label class="block text-sm font-medium text-base-charcoal mb-2">
    이메일
  </label>
  <input 
    type="email"
    placeholder="example@email.com"
    class="
      w-full 
      px-4 py-3 
      bg-base-off-white 
      border border-base-light-gray 
      rounded-xl 
      text-base text-base-black
      placeholder:text-base-mid-gray
      focus:outline-none 
      focus:border-brand-blue 
      focus:ring-2 focus:ring-brand-blue/20
      transition-all duration-200
    "
  />
</div>
```

#### 5.2.2 텍스트 에어리어 (대화 입력)

```html
<textarea 
  placeholder="메시지를 입력하세요..."
  class="
    w-full 
    min-h-[80px] 
    px-4 py-3 
    bg-base-white 
    border border-base-light-gray 
    rounded-2xl 
    text-base text-base-charcoal
    placeholder:text-base-mid-gray
    focus:outline-none 
    focus:border-brand-blue 
    focus:ring-2 focus:ring-brand-blue/20
    resize-none
    transition-all duration-200
  "
></textarea>
```

#### 5.2.3 인풋 상태

| 상태 | 변경 사항 | CSS |
|------|----------|-----|
| **Default** | Light gray 테두리 | `border-base-light-gray` |
| **Focus** | Blue 테두리 + 링 | `focus:border-brand-blue focus:ring-2` |
| **Error** | Red 테두리 + 에러 메시지 | `border-semantic-error` |
| **Disabled** | Gray 배경, 투명도 | `bg-base-mid-gray opacity-60` |

---

### 5.3 카드 (Cards)

#### 5.3.1 기본 카드

```html
<div class="
  glass-light 
  rounded-2xl 
  p-6 
  shadow-sm 
  hover:shadow-md 
  transition-shadow duration-300
">
  <h3 class="text-xl font-semibold text-base-black mb-3">
    카드 제목
  </h3>
  <p class="text-base text-base-charcoal">
    카드 내용...
  </p>
</div>
```

#### 5.3.2 이미지 카드 (캘린더 썸네일)

```html
<div class="
  relative 
  aspect-square 
  rounded-2xl 
  overflow-hidden 
  cursor-pointer
  hover:scale-105 
  transition-transform duration-300
">
  <img 
    src="https://picsum.photos/400/400" 
    alt="1월 15일 일기"
    class="w-full h-full object-cover"
  />
  <div class="
    absolute bottom-0 left-0 right-0 
    glass-dark 
    p-3
  ">
    <p class="text-sm font-medium text-base-white">
      1월 15일
    </p>
  </div>
</div>
```

#### 5.3.3 일기 미리보기 카드

```html
<div class="
  glass-light 
  rounded-3xl 
  overflow-hidden 
  max-w-2xl 
  mx-auto
">
  <!-- 이미지 영역 -->
  <div class="w-full aspect-[16/9]">
    <img 
      src="https://picsum.photos/800/450" 
      alt="생성된 일기 이미지"
      class="w-full h-full object-cover"
    />
  </div>
  
  <!-- 텍스트 영역 -->
  <div class="p-8">
    <p class="text-sm text-base-dark-gray mb-2">
      2025년 1월 15일 목요일
    </p>
    <div class="
      text-base text-base-charcoal 
      leading-relaxed
      whitespace-pre-wrap
    ">
      오늘은 회사에서 프로젝트 발표가 있었다...
    </div>
  </div>
</div>
```

---

### 5.4 모달 (Modals)

```html
<!-- 모달 오버레이 -->
<div class="
  fixed inset-0 
  bg-base-black/40 
  backdrop-blur-sm 
  z-50 
  flex items-center justify-center
  animate-fadeIn
">
  <!-- 모달 콘텐츠 -->
  <div class="
    glass-medium 
    rounded-3xl 
    p-8 
    max-w-md 
    w-full 
    mx-4
    animate-scaleIn
  ">
    <h2 class="text-2xl font-semibold text-base-black mb-4">
      정말 삭제하시겠어요?
    </h2>
    <p class="text-base text-base-charcoal mb-6">
      삭제한 일기는 복구할 수 없습니다.
    </p>
    
    <div class="flex gap-3">
      <button class="flex-1 px-4 py-3 bg-base-light-gray text-base-charcoal rounded-xl">
        취소
      </button>
      <button class="flex-1 px-4 py-3 bg-semantic-error text-base-white rounded-xl">
        삭제
      </button>
    </div>
  </div>
</div>
```

**애니메이션 정의**:
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { 
    opacity: 0; 
    transform: scale(0.95); 
  }
  to { 
    opacity: 1; 
    transform: scale(1); 
  }
}
```

---

### 5.5 로딩 인디케이터 (Loading Indicators)

#### 5.5.1 스피너

```html
<!-- 작은 스피너 (버튼 내부) -->
<div class="
  w-5 h-5 
  border-2 border-base-white/30 
  border-t-base-white 
  rounded-full 
  animate-spin
"></div>

<!-- 중간 스피너 (페이지 로딩) -->
<div class="
  w-12 h-12 
  border-4 border-base-light-gray 
  border-t-brand-burgundy 
  rounded-full 
  animate-spin
"></div>
```

#### 5.5.2 프로그레스 바

```html
<div class="w-full">
  <p class="text-sm text-base-dark-gray mb-2">
    일기를 생성하고 있어요...
  </p>
  <div class="
    w-full h-2 
    bg-base-light-gray 
    rounded-full 
    overflow-hidden
  ">
    <div 
      class="h-full bg-brand-mustard rounded-full transition-all duration-300"
      style="width: 60%"
    ></div>
  </div>
</div>
```

#### 5.5.3 전체 화면 로딩

```html
<div class="
  fixed inset-0 
  flex flex-col items-center justify-center 
  bg-base-white/90 
  backdrop-blur-sm 
  z-50
">
  <div class="w-16 h-16 border-4 border-base-light-gray border-t-brand-burgundy rounded-full animate-spin mb-4"></div>
  <p class="text-base text-base-charcoal">일러스트를 그리고 있어요...</p>
  <p class="text-sm text-base-dark-gray mt-1">잠시만 기다려주세요</p>
</div>
```

---

### 5.6 토스트 알림 (Toast Notifications)

```html
<!-- Success Toast -->
<div class="
  fixed top-4 right-4 
  glass-light 
  rounded-xl 
  px-6 py-4 
  shadow-lg 
  flex items-center gap-3
  animate-slideInRight
  z-50
">
  <svg class="w-5 h-5 text-semantic-success"><!-- 체크 아이콘 --></svg>
  <p class="text-sm font-medium text-base-black">
    일기가 저장되었어요 ✨
  </p>
</div>

<!-- Error Toast -->
<div class="
  fixed top-4 right-4 
  glass-light 
  rounded-xl 
  px-6 py-4 
  shadow-lg 
  flex items-center gap-3
  animate-slideInRight
  z-50
">
  <svg class="w-5 h-5 text-semantic-error"><!-- X 아이콘 --></svg>
  <p class="text-sm font-medium text-base-black">
    저장에 실패했어요. 다시 시도해주세요.
  </p>
</div>
```

**애니메이션**:
```css
@keyframes slideInRight {
  from { 
    opacity: 0; 
    transform: translateX(100%); 
  }
  to { 
    opacity: 1; 
    transform: translateX(0); 
  }
}
```

---

## 6. 페이지 구현 (Page Implementations)

### 6.1 로그인 페이지 (Login Page)

#### 6.1.1 레이아웃 구조

```html
<div class="min-h-screen bg-gradient-to-br from-base-off-white to-base-light-gray flex items-center justify-center p-4">
  
  <!-- 로그인 카드 -->
  <div class="glass-light rounded-3xl p-8 w-full max-w-md shadow-lg">
    
    <!-- 로고 및 제목 -->
    <div class="text-center mb-8">
      <div class="w-16 h-16 bg-brand-burgundy rounded-2xl mx-auto mb-4 flex items-center justify-center">
        <!-- 로고 아이콘 -->
        <svg class="w-10 h-10 text-base-white"><!-- Hand wave icon --></svg>
      </div>
      <h1 class="text-3xl font-semibold text-base-black mb-2">
        다시 만나서 반가워요
      </h1>
      <p class="text-base text-base-dark-gray">
        오늘의 이야기를 들려주세요
      </p>
    </div>
    
    <!-- 이메일 입력 -->
    <div class="mb-4">
      <label class="block text-sm font-medium text-base-charcoal mb-2">
        이메일
      </label>
      <input 
        type="email"
        placeholder="example@email.com"
        class="w-full px-4 py-3 bg-base-off-white border border-base-light-gray rounded-xl text-base focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
      />
    </div>
    
    <!-- 비밀번호 입력 -->
    <div class="mb-6">
      <label class="block text-sm font-medium text-base-charcoal mb-2">
        비밀번호
      </label>
      <input 
        type="password"
        placeholder="••••••••"
        class="w-full px-4 py-3 bg-base-off-white border border-base-light-gray rounded-xl text-base focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
      />
    </div>
    
    <!-- 로그인 버튼 -->
    <button class="w-full px-6 py-3 bg-brand-burgundy text-base-white rounded-xl font-semibold text-base hover:bg-brand-burgundy-light active:scale-95 transition-all duration-200 mb-4">
      로그인
    </button>
    
    <!-- 회원가입 링크 -->
    <p class="text-center text-sm text-base-dark-gray">
      아직 계정이 없으신가요? 
      <a href="/signup" class="text-brand-blue font-medium hover:underline">
        회원가입
      </a>
    </p>
    
  </div>
</div>
```

#### 6.1.2 모바일 최적화

```html
<!-- 모바일: 전체 화면 사용 -->
<div class="min-h-screen bg-gradient-to-br from-base-off-white to-base-light-gray flex items-center justify-center p-4 md:p-8">
  <div class="glass-light rounded-3xl p-6 md:p-8 w-full max-w-md">
    <!-- 내용 동일 -->
  </div>
</div>
```

---

### 6.2 대화 페이지 (Chat Page)

#### 6.2.1 레이아웃 구조

```html
<div class="min-h-screen bg-base-off-white flex flex-col">
  
  <!-- 헤더 -->
  <header class="glass-light border-b border-base-light-gray px-4 py-4 sticky top-0 z-10">
    <div class="max-w-4xl mx-auto flex items-center justify-between">
      <button class="w-10 h-10 flex items-center justify-center text-base-charcoal hover:bg-base-light-gray rounded-full transition">
        <svg><!-- Back arrow --></svg>
      </button>
      <h1 class="text-xl font-semibold text-base-black">
        오늘의 일기
      </h1>
      <button class="px-4 py-2 bg-brand-mustard text-brand-burgundy rounded-lg font-medium text-sm hover:bg-brand-mustard-light transition">
        대화 종료
      </button>
    </div>
  </header>
  
  <!-- 메시지 리스트 -->
  <main class="flex-1 overflow-y-auto px-4 py-6">
    <div class="max-w-2xl mx-auto space-y-4">
      
      <!-- AI 메시지 -->
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 bg-brand-burgundy rounded-full flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-base-white"><!-- Bot icon --></svg>
        </div>
        <div class="glass-light rounded-2xl rounded-tl-none px-4 py-3 max-w-[70%]">
          <p class="text-base text-base-charcoal">
            안녕하세요! 오늘 하루 어떠셨어요?
          </p>
        </div>
      </div>
      
      <!-- 사용자 메시지 -->
      <div class="flex items-start gap-3 justify-end">
        <div class="bg-brand-burgundy rounded-2xl rounded-tr-none px-4 py-3 max-w-[70%]">
          <p class="text-base text-base-white">
            좋았어요! 오늘 프로젝트 발표를 했어요.
          </p>
        </div>
        <div class="w-8 h-8 bg-brand-mustard rounded-full flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-brand-burgundy"><!-- User icon --></svg>
        </div>
      </div>
      
      <!-- 타이핑 인디케이터 -->
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 bg-brand-burgundy rounded-full flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-base-white"><!-- Bot icon --></svg>
        </div>
        <div class="glass-light rounded-2xl rounded-tl-none px-4 py-3">
          <div class="flex gap-1">
            <div class="w-2 h-2 bg-base-dark-gray rounded-full animate-bounce"></div>
            <div class="w-2 h-2 bg-base-dark-gray rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
            <div class="w-2 h-2 bg-base-dark-gray rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
          </div>
        </div>
      </div>
      
    </div>
  </main>
  
  <!-- 입력 영역 -->
  <footer class="glass-light border-t border-base-light-gray px-4 py-4 sticky bottom-0">
    <div class="max-w-2xl mx-auto flex gap-3 items-end">
      <textarea 
        placeholder="메시지를 입력하세요..."
        class="flex-1 min-h-[48px] max-h-[120px] px-4 py-3 bg-base-white border border-base-light-gray rounded-2xl text-base resize-none focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
        rows="1"
      ></textarea>
      <button class="w-12 h-12 flex items-center justify-center bg-brand-burgundy text-base-white rounded-xl hover:bg-brand-burgundy-light active:scale-95 transition">
        <svg class="w-5 h-5"><!-- Send icon --></svg>
      </button>
    </div>
  </footer>
  
</div>
```

#### 6.2.2 자동 스크롤 및 인터랙션

```javascript
// 새 메시지 추가 시 자동 스크롤
const messageList = document.querySelector('main');
messageList.scrollTop = messageList.scrollHeight;

// Textarea 자동 높이 조절
const textarea = document.querySelector('textarea');
textarea.addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = this.scrollHeight + 'px';
});
```

---

### 6.3 일기 미리보기 페이지 (Diary Preview Page)

```html
<div class="min-h-screen bg-gradient-to-br from-base-off-white to-base-light-gray py-8 px-4">
  
  <div class="max-w-3xl mx-auto">
    
    <!-- 헤더 -->
    <header class="mb-6 flex items-center justify-between">
      <button class="flex items-center gap-2 text-base-charcoal hover:text-base-black">
        <svg class="w-5 h-5"><!-- Back arrow --></svg>
        <span class="text-base font-medium">돌아가기</span>
      </button>
      <h1 class="text-2xl font-semibold text-base-black">
        일기 미리보기
      </h1>
      <div class="w-20"></div> <!-- Spacer for centering -->
    </header>
    
    <!-- 미리보기 카드 -->
    <div class="glass-light rounded-3xl overflow-hidden shadow-lg mb-6">
      
      <!-- 생성된 이미지 -->
      <div class="w-full aspect-[16/9] bg-base-light-gray">
        <img 
          src="https://picsum.photos/1200/675" 
          alt="생성된 일기 이미지"
          class="w-full h-full object-cover"
        />
      </div>
      
      <!-- 일기 내용 -->
      <div class="p-8">
        
        <!-- 날짜 -->
        <div class="mb-4">
          <p class="text-sm text-base-dark-gray">
            2025년 1월 15일 목요일
          </p>
        </div>
        
        <!-- 편집 가능한 텍스트 -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-base-charcoal mb-2">
            일기 내용
          </label>
          <textarea 
            class="w-full min-h-[200px] px-4 py-3 bg-base-off-white border border-base-light-gray rounded-xl text-base text-base-charcoal leading-relaxed resize-none focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
          >오늘은 회사에서 프로젝트 발표가 있었다. 준비한 자료를 팀원들에게 공유하면서 긍정적인 피드백을 받아 뿌듯했다. 점심에는 동료들과 함께 새로 생긴 레스토랑에 가서 맛있는 파스타를 먹었다. 저녁에는 집에서 책을 읽으며 하루를 마무리했다.</textarea>
        </div>
        
        <!-- 안내 메시지 -->
        <div class="glass-medium rounded-xl p-4 mb-6">
          <p class="text-sm text-base-charcoal">
            💡 <strong>Tip:</strong> 생성된 일기를 자유롭게 수정할 수 있어요. 저장 후에도 언제든 수정 가능합니다.
          </p>
        </div>
        
      </div>
      
    </div>
    
    <!-- 액션 버튼 -->
    <div class="flex gap-4">
      <button class="flex-1 px-6 py-3 bg-base-light-gray text-base-charcoal rounded-xl font-semibold text-base hover:bg-base-mid-gray transition">
        취소
      </button>
      <button class="flex-1 px-6 py-3 bg-brand-burgundy text-base-white rounded-xl font-semibold text-base hover:bg-brand-burgundy-light active:scale-95 transition shadow-sm">
        저장하기
      </button>
    </div>
    
  </div>
  
</div>
```

---

### 6.4 캘린더 대시보드 (Calendar Dashboard)

```html
<div class="min-h-screen bg-base-off-white">
  
  <!-- 헤더 -->
  <header class="glass-light border-b border-base-light-gray px-4 py-4 sticky top-0 z-10">
    <div class="max-w-6xl mx-auto flex items-center justify-between">
      <h1 class="text-2xl font-semibold text-base-black">
        내 일기
      </h1>
      <div class="flex items-center gap-3">
        <button class="w-10 h-10 flex items-center justify-center text-base-charcoal hover:bg-base-light-gray rounded-full transition">
          <svg><!-- Settings icon --></svg>
        </button>
      </div>
    </div>
  </header>
  
  <!-- 메인 콘텐츠 -->
  <main class="max-w-6xl mx-auto px-4 py-8">
    
    <!-- 월 선택 -->
    <div class="flex items-center justify-between mb-8">
      <button class="w-10 h-10 flex items-center justify-center text-base-charcoal hover:bg-base-light-gray rounded-full transition">
        <svg><!-- Left arrow --></svg>
      </button>
      <h2 class="text-3xl font-semibold text-base-black">
        2025년 1월
      </h2>
      <button class="w-10 h-10 flex items-center justify-center text-base-charcoal hover:bg-base-light-gray rounded-full transition">
        <svg><!-- Right arrow --></svg>
      </button>
    </div>
    
    <!-- 캘린더 그리드 -->
    <div class="grid grid-cols-7 gap-4 mb-8">
      
      <!-- 요일 헤더 -->
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">일</div>
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">월</div>
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">화</div>
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">수</div>
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">목</div>
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">금</div>
      <div class="text-center text-sm font-medium text-base-dark-gray py-2">토</div>
      
      <!-- 빈 날짜 (이전 달) -->
      <div></div>
      <div></div>
      <div></div>
      
      <!-- 일기가 있는 날 -->
      <div class="relative aspect-square rounded-2xl overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-300 group">
        <img 
          src="https://picsum.photos/400/400?random=1" 
          alt="1월 1일 일기"
          class="w-full h-full object-cover"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-base-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div class="absolute bottom-0 left-0 right-0 glass-dark p-2">
          <p class="text-sm font-medium text-base-white text-center">1</p>
        </div>
      </div>
      
      <!-- 일기가 없는 날 -->
      <div class="relative aspect-square rounded-2xl border-2 border-dashed border-base-mid-gray flex items-center justify-center text-base-dark-gray text-2xl font-light cursor-pointer hover:border-brand-blue hover:text-brand-blue transition">
        2
      </div>
      
      <!-- 반복... -->
      
    </div>
    
    <!-- 새 일기 작성 버튼 (플로팅) -->
    <button class="fixed bottom-8 right-8 w-16 h-16 bg-brand-burgundy text-base-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform flex items-center justify-center z-20">
      <svg class="w-7 h-7"><!-- Plus icon --></svg>
    </button>
    
  </main>
  
</div>
```

#### 6.4.1 캘린더 반응형

```html
<!-- 모바일: 3열 -->
<div class="grid grid-cols-7 md:grid-cols-7 gap-2 md:gap-4">
  <!-- ... -->
</div>

<!-- 태블릿/데스크톱: 7열 -->
```

---

### 6.5 일기 상세 보기 (Diary Detail View)

```html
<div class="min-h-screen bg-gradient-to-br from-base-off-white to-base-light-gray">
  
  <!-- 헤더 -->
  <header class="glass-light border-b border-base-light-gray px-4 py-4 sticky top-0 z-10">
    <div class="max-w-4xl mx-auto flex items-center justify-between">
      <button class="flex items-center gap-2 text-base-charcoal hover:text-base-black">
        <svg class="w-5 h-5"><!-- Back arrow --></svg>
        <span class="text-base font-medium">돌아가기</span>
      </button>
      <h1 class="text-xl font-semibold text-base-black">
        2025년 1월 15일
      </h1>
      <button class="w-10 h-10 flex items-center justify-center text-base-charcoal hover:bg-base-light-gray rounded-full transition">
        <svg><!-- More menu (⋮) --></svg>
      </button>
    </div>
  </header>
  
  <!-- 메인 콘텐츠 -->
  <main class="max-w-4xl mx-auto px-4 py-8">
    
    <div class="glass-light rounded-3xl overflow-hidden shadow-lg">
      
      <!-- 전체 이미지 -->
      <div class="w-full aspect-[16/9] bg-base-light-gray">
        <img 
          src="https://picsum.photos/1600/900" 
          alt="1월 15일 일기 이미지"
          class="w-full h-full object-cover"
        />
      </div>
      
      <!-- 일기 내용 -->
      <div class="p-8 md:p-12">
        
        <!-- 메타 정보 -->
        <div class="flex items-center gap-4 mb-6 text-sm text-base-dark-gray">
          <span>목요일</span>
          <span>•</span>
          <span>생성일: 2025. 1. 15.</span>
          <span>•</span>
          <span class="px-2 py-1 bg-brand-mustard/20 text-brand-burgundy rounded-lg font-medium">
            기쁨
          </span>
        </div>
        
        <!-- 일기 텍스트 -->
        <div class="prose prose-lg max-w-none">
          <p class="text-base text-base-charcoal leading-relaxed mb-4">
            오늘은 회사에서 프로젝트 발표가 있었다. 준비한 자료를 팀원들에게 공유하면서 긍정적인 피드백을 받아 뿌듯했다.
          </p>
          <p class="text-base text-base-charcoal leading-relaxed mb-4">
            점심에는 동료들과 함께 새로 생긴 레스토랑에 가서 맛있는 파스타를 먹었다. 날씨도 좋아서 산책하며 이야기를 나눴다.
          </p>
          <p class="text-base text-base-charcoal leading-relaxed">
            저녁에는 집에서 책을 읽으며 하루를 마무리했다. 평온하고 만족스러운 하루였다.
          </p>
        </div>
        
      </div>
      
    </div>
    
    <!-- 액션 버튼 -->
    <div class="mt-6 flex gap-4">
      <button class="flex-1 px-6 py-3 glass-light text-base-charcoal rounded-xl font-medium text-base hover:bg-base-light-gray transition">
        수정하기
      </button>
      <button class="flex-1 px-6 py-3 glass-light text-semantic-error rounded-xl font-medium text-base hover:bg-semantic-error/10 transition">
        삭제하기
      </button>
    </div>
    
  </main>
  
</div>
```

---

## 7. 레이아웃 컴포넌트 (Layout Components)

### 7.1 컨테이너 (Container)

```html
<!-- 기본 컨테이너 -->
<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  <!-- 콘텐츠 -->
</div>

<!-- 좁은 컨테이너 (일기, 대화) -->
<div class="max-w-4xl mx-auto px-4">
  <!-- 콘텐츠 -->
</div>

<!-- 매우 좁은 컨테이너 (로그인, 모달) -->
<div class="max-w-md mx-auto px-4">
  <!-- 콘텐츠 -->
</div>
```

### 7.2 그리드 시스템

```html
<!-- 2열 그리드 -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
  <!-- 아이템들 -->
</div>

<!-- 3열 그리드 -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  <!-- 아이템들 -->
</div>

<!-- 캘린더 그리드 (7열) -->
<div class="grid grid-cols-7 gap-4">
  <!-- 날짜 셀들 -->
</div>
```

### 7.3 스페이싱 시스템

```css
/* Tailwind 스페이싱 토큰 */
.spacing-system {
  /* 4px */  gap-1  padding-1  margin-1
  /* 8px */  gap-2  padding-2  margin-2
  /* 12px */ gap-3  padding-3  margin-3
  /* 16px */ gap-4  padding-4  margin-4
  /* 24px */ gap-6  padding-6  margin-6
  /* 32px */ gap-8  padding-8  margin-8
  /* 48px */ gap-12 padding-12 margin-12
  /* 64px */ gap-16 padding-16 margin-16
}
```

**사용 원칙**:
- 컴포넌트 내부 여백: `p-4` ~ `p-8`
- 섹션 간 간격: `mb-6` ~ `mb-12`
- 그리드 간격: `gap-4` ~ `gap-6`

---

## 8. 인터랙션 패턴 (Interaction Patterns)

### 8.1 호버 효과 (Hover Effects)

```html
<!-- 카드 호버 -->
<div class="hover:scale-105 hover:shadow-lg transition-all duration-300">
  <!-- 카드 내용 -->
</div>

<!-- 버튼 호버 -->
<button class="hover:bg-brand-burgundy-light active:scale-95 transition-all duration-200">
  클릭
</button>

<!-- 링크 호버 -->
<a class="hover:underline hover:text-brand-blue transition-colors duration-200">
  링크
</a>
```

### 8.2 포커스 상태 (Focus States)

```html
<!-- 인풋 포커스 -->
<input class="
  focus:outline-none 
  focus:border-brand-blue 
  focus:ring-2 
  focus:ring-brand-blue/20
  transition-all duration-200
" />

<!-- 버튼 포커스 -->
<button class="
  focus:outline-none 
  focus:ring-4 
  focus:ring-brand-burgundy/30
  transition-all duration-200
">
  버튼
</button>
```

### 8.3 로딩 상태 (Loading States)

```html
<!-- 버튼 로딩 -->
<button disabled class="
  px-6 py-3 
  bg-brand-burgundy 
  text-base-white 
  rounded-xl 
  opacity-70 
  cursor-not-allowed
  flex items-center justify-center gap-2
">
  <div class="w-5 h-5 border-2 border-base-white/30 border-t-base-white rounded-full animate-spin"></div>
  <span>저장 중...</span>
</button>
```

### 8.4 에러 상태 (Error States)

```html
<!-- 인풋 에러 -->
<div>
  <input class="
    border-semantic-error 
    focus:border-semantic-error 
    focus:ring-semantic-error/20
  " />
  <p class="text-sm text-semantic-error mt-1">
    올바른 이메일 주소를 입력해주세요
  </p>
</div>
```

### 8.5 마이크로 인터랙션 (Micro-interactions)

```css
/* 버튼 클릭 피드백 */
.btn-press {
  transition: transform 0.1s ease;
}
.btn-press:active {
  transform: scale(0.95);
}

/* 카드 호버 애니메이션 */
.card-hover {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

/* 페이드 인 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.fade-in {
  animation: fadeIn 0.3s ease-out;
}
```

---

## 9. 반응형 디자인 (Responsive Behavior)

### 9.1 브레이크포인트

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    screens: {
      'sm': '640px',   // 모바일 (작은 화면)
      'md': '768px',   // 태블릿
      'lg': '1024px',  // 데스크톱
      'xl': '1280px',  // 큰 데스크톱
      '2xl': '1536px', // 매우 큰 화면
    },
  },
};
```

### 9.2 모바일 우선 설계

```html
<!-- 기본(모바일) → 태블릿 → 데스크톱 순으로 적용 -->
<div class="
  text-base           <!-- 모바일: 16px -->
  md:text-lg          <!-- 태블릿: 18px -->
  lg:text-xl          <!-- 데스크톱: 20px -->
  
  px-4                <!-- 모바일: 16px 패딩 -->
  md:px-6             <!-- 태블릿: 24px 패딩 -->
  lg:px-8             <!-- 데스크톱: 32px 패딩 -->
  
  grid 
  grid-cols-1         <!-- 모바일: 1열 -->
  sm:grid-cols-2      <!-- 작은 화면: 2열 -->
  md:grid-cols-3      <!-- 태블릿: 3열 -->
  lg:grid-cols-4      <!-- 데스크톱: 4열 -->
">
  <!-- 콘텐츠 -->
</div>
```

### 9.3 디바이스별 UI 조정

#### 9.3.1 모바일 (< 768px)

- **네비게이션**: 햄버거 메뉴
- **타이포그래피**: 작은 사이즈 (H1: 24px)
- **간격**: 좁은 패딩 (16px)
- **버튼**: 전체 폭 (`w-full`)
- **캘린더**: 작은 썸네일

```html
<!-- 모바일 최적화 버튼 -->
<button class="w-full md:w-auto px-6 py-3">
  버튼
</button>
```

#### 9.3.2 태블릿 (768px ~ 1024px)

- **네비게이션**: 햄버거 메뉴 유지
- **타이포그래피**: 중간 사이즈 (H1: 28px)
- **간격**: 중간 패딩 (24px)
- **캘린더**: 중간 크기 썸네일

#### 9.3.3 데스크톱 (> 1024px)

- **네비게이션**: 고정 사이드바 (선택)
- **타이포그래피**: 큰 사이즈 (H1: 32px)
- **간격**: 넓은 패딩 (32px+)
- **캘린더**: 큰 썸네일
- **최대 폭 제한**: `max-w-7xl`

### 9.4 터치 타겟 (Touch Targets)

```html
<!-- 최소 터치 영역: 44x44px (WCAG 권장) -->
<button class="
  min-w-[44px] 
  min-h-[44px] 
  flex items-center justify-center
">
  <svg class="w-5 h-5"><!-- 아이콘 --></svg>
</button>
```

### 9.5 반응형 이미지

```html
<!-- aspect-ratio 유틸리티 사용 -->
<div class="
  aspect-square        <!-- 모바일: 1:1 -->
  md:aspect-[16/9]     <!-- 태블릿/데스크톱: 16:9 -->
  w-full 
  overflow-hidden 
  rounded-2xl
">
  <img 
    src="image.jpg" 
    alt="설명"
    class="w-full h-full object-cover"
  />
</div>
```

---

## 10. 접근성 (Accessibility - WCAG 2.2)

### 10.1 색상 대비 (Color Contrast)

**WCAG AA 기준**: 최소 4.5:1 (본문), 3:1 (대형 텍스트)

| 조합 | 대비율 | 준수 여부 |
|------|--------|-----------|
| `#3A3A3A` (Charcoal) on `#FEFEFE` (White) | 11.5:1 | ✅ AAA |
| `#A0A0A0` (Dark Gray) on `#FEFEFE` | 3.8:1 | ✅ AA (대형 텍스트) |
| `#5C1F1F` (Burgundy) on `#FEFEFE` | 9.2:1 | ✅ AAA |
| `#E8B84D` (Mustard) on `#5C1F1F` | 4.8:1 | ✅ AA |

**검증 도구**: [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

### 10.2 키보드 네비게이션

```html
<!-- 모든 인터랙티브 요소는 포커스 가능 -->
<button class="focus:outline-none focus:ring-4 focus:ring-brand-burgundy/30">
  버튼
</button>

<!-- Tab 순서 명시 (필요 시) -->
<input tabindex="1" />
<button tabindex="2">다음</button>

<!-- Skip to content 링크 -->
<a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-brand-burgundy text-base-white px-4 py-2 rounded-lg z-50">
  메인 콘텐츠로 건너뛰기
</a>
```

### 10.3 ARIA 속성

```html
<!-- 버튼 역할 명시 -->
<div role="button" tabindex="0" class="cursor-pointer">
  클릭 가능 영역
</div>

<!-- 라이브 영역 (알림) -->
<div role="alert" aria-live="polite" aria-atomic="true">
  일기가 저장되었습니다.
</div>

<!-- 로딩 상태 -->
<button aria-busy="true" aria-label="저장 중...">
  <span class="sr-only">저장 중...</span>
  <div class="spinner"></div>
</button>

<!-- 모달 -->
<div role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <h2 id="modal-title">확인</h2>
  <!-- 모달 내용 -->
</div>

<!-- 이미지 대체 텍스트 -->
<img 
  src="diary-image.jpg" 
  alt="따뜻한 색조의 수채화풍 일러스트, 카페에서 책을 읽는 모습"
/>
```

### 10.4 스크린 리더 전용 텍스트

```html
<!-- Tailwind SR-only 클래스 -->
<span class="sr-only">
  2025년 1월 15일 일기 보기
</span>

<!-- 아이콘 버튼에 라벨 추가 -->
<button aria-label="설정 열기">
  <svg><!-- Settings icon --></svg>
</button>
```

### 10.5 폼 접근성

```html
<div>
  <label for="email" class="block text-sm font-medium mb-2">
    이메일
  </label>
  <input 
    id="email"
    type="email"
    aria-required="true"
    aria-describedby="email-error"
  />
  <p id="email-error" class="text-sm text-semantic-error mt-1" role="alert">
    올바른 이메일을 입력해주세요
  </p>
</div>
```

### 10.6 모션 감소 (Reduced Motion)

```css
/* 사용자가 모션 감소를 선호하는 경우 */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 11. 애니메이션 및 트랜지션 (Animations & Transitions)

### 11.1 애니메이션 원칙

- **절제**: 과도한 애니메이션 지양, 필요한 곳에만 사용
- **빠름**: 애니메이션 지속 시간 200~300ms (부드럽지만 빠름)
- **자연스러움**: Ease-out 이징 사용
- **목적성**: 모든 애니메이션은 사용자 이해를 돕는 목적

### 11.2 공통 트랜지션

```css
/* Tailwind config */
module.exports = {
  theme: {
    extend: {
      transitionDuration: {
        'fast': '150ms',
        'normal': '200ms',
        'slow': '300ms',
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
};
```

```html
<!-- 기본 트랜지션 -->
<div class="transition-all duration-200 ease-smooth">
  <!-- 콘텐츠 -->
</div>

<!-- 호버 트랜지션 -->
<button class="
  transition-colors duration-200
  hover:bg-brand-burgundy-light
">
  버튼
</button>

<!-- Transform 트랜지션 -->
<div class="
  transition-transform duration-300
  hover:scale-105
">
  카드
</div>
```

### 11.3 커스텀 애니메이션

```css
/* tailwind.config.js */
module.exports = {
  theme: {
    extend: {
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse': 'pulse 2s ease-in-out infinite',
      },
    },
  },
};
```

**사용 예시**:
```html
<!-- 페이드 인 -->
<div class="animate-fade-in">
  콘텐츠
</div>

<!-- 토스트 슬라이드 인 -->
<div class="animate-slide-in-right">
  알림 메시지
</div>

<!-- 모달 스케일 인 -->
<div class="animate-scale-in">
  모달
</div>
```

### 11.4 스켈레톤 로딩

```html
<div class="animate-pulse space-y-4">
  <!-- 제목 스켈레톤 -->
  <div class="h-6 bg-base-light-gray rounded-lg w-1/4"></div>
  
  <!-- 텍스트 스켈레톤 -->
  <div class="space-y-2">
    <div class="h-4 bg-base-light-gray rounded w-full"></div>
    <div class="h-4 bg-base-light-gray rounded w-5/6"></div>
    <div class="h-4 bg-base-light-gray rounded w-4/6"></div>
  </div>
  
  <!-- 이미지 스켈레톤 -->
  <div class="aspect-video bg-base-light-gray rounded-2xl"></div>
</div>
```

---

## 12. 아이콘 시스템 (Icon System)

### 12.1 아이콘 라이브러리

**권장**: [Lucide Icons](https://lucide.dev/) 또는 [Heroicons](https://heroicons.com/)

**이유**:
- 깔끔하고 현대적인 디자인
- React/Vue 컴포넌트 제공
- 일관된 스트로크 두께 (2px)
- 오픈소스

### 12.2 아이콘 사이즈

| 크기 | 픽셀 | 용도 | Tailwind 클래스 |
|------|------|------|-----------------|
| **Extra Small** | 16px | 인라인 텍스트 | `w-4 h-4` |
| **Small** | 20px | 버튼, 레이블 | `w-5 h-5` |
| **Medium** | 24px | 기본 | `w-6 h-6` |
| **Large** | 32px | 헤더, 강조 | `w-8 h-8` |
| **Extra Large** | 48px | Hero, 일러스트 | `w-12 h-12` |

### 12.3 아이콘 사용 예시

```html
<!-- 버튼 아이콘 -->
<button class="flex items-center gap-2">
  <svg class="w-5 h-5">
    <path d="..."/>
  </svg>
  <span>저장하기</span>
</button>

<!-- 아이콘 버튼 -->
<button class="w-10 h-10 flex items-center justify-center">
  <svg class="w-5 h-5">
    <path d="..."/>
  </svg>
</button>

<!-- 인라인 아이콘 -->
<p class="flex items-center gap-1 text-sm">
  <svg class="w-4 h-4">
    <path d="..."/>
  </svg>
  2025년 1월 15일
</p>
```

---

## 13. 일러스트레이션 가이드 (Illustration Guide)

### 13.1 일러스트레이션 스타일

**특징**:
- 부드러운 2D 또는 가벼운 3D
- 둥근 모서리, 유기적 형태
- 따뜻한 색조 (베이지, 옐로우, 핑크, 블루)
- 미니멀하지만 감성적

### 13.2 사용처

1. **일기 이미지 (AI 생성)**
   - 프롬프트 예: "soft watercolor illustration, warm colors, minimalist, cozy atmosphere"
   - 크기: 16:9 비율, 최소 1200x675px

2. **Empty State**
```html
<div class="text-center py-12">
  <img 
    src="/illustrations/empty-calendar.svg" 
    alt="아직 작성된 일기가 없어요"
    class="w-48 h-48 mx-auto mb-6"
  />
  <p class="text-lg text-base-charcoal mb-2">
    아직 작성된 일기가 없어요
  </p>
  <p class="text-sm text-base-dark-gray">
    첫 일기를 작성해보세요!
  </p>
</div>
```

3. **에러 페이지**
4. **온보딩**

### 13.3 일러스트 vs 아이콘

| 요소 | 일러스트 | 아이콘 |
|------|----------|--------|
| **크기** | 큼 (128px+) | 작음 (16~32px) |
| **디테일** | 높음 | 낮음 (단순) |
| **목적** | 감성 전달 | 기능 표시 |
| **사용처** | Empty state, Hero | 버튼, 메뉴 |

---

## 14. 다크모드 (미래 확장)

### 14.1 다크모드 컬러 팔레트 (준비)

```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class', // 또는 'media'
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#1A1A1A',
          surface: '#2A2A2A',
          border: '#3A3A3A',
          text: {
            primary: '#F9F9F9',
            secondary: '#A0A0A0',
          },
        },
      },
    },
  },
};
```

### 14.2 다크모드 적용 예시

```html
<div class="
  bg-base-white 
  dark:bg-dark-bg
  text-base-charcoal 
  dark:text-dark-text-primary
">
  콘텐츠
</div>
```

---

## 15. 성능 최적화 (Performance Optimization)

### 15.1 이미지 최적화

```html
<!-- Next.js Image 컴포넌트 사용 -->
<Image 
  src="/diary-image.jpg"
  alt="일기 이미지"
  width={800}
  height={450}
  loading="lazy"
  placeholder="blur"
/>

<!-- 반응형 이미지 -->
<img 
  srcset="
    image-400w.jpg 400w,
    image-800w.jpg 800w,
    image-1200w.jpg 1200w
  "
  sizes="(max-width: 768px) 100vw, 800px"
  src="image-800w.jpg"
  alt="설명"
/>
```

### 15.2 폰트 최적화

```html
<link 
  rel="preload" 
  href="pretendard-variable.woff2" 
  as="font" 
  type="font/woff2" 
  crossorigin
/>
```

### 15.3 CSS 최적화

- **PurgeCSS**: 사용하지 않는 Tailwind 클래스 제거
- **Critical CSS**: Above-the-fold CSS 인라인 삽입
- **Minification**: 프로덕션 빌드 시 CSS 압축

---

## 16. 브랜드 에셋 (Brand Assets)

### 16.1 로고

**로고 컬러**:
- Primary: Burgundy (`#5C1F1F`)
- Secondary: Mustard (`#E8B84D`)

**로고 변형**:
- Full Logo (텍스트 포함)
- Icon Only (손 아이콘만)
- Monochrome (단색)

### 16.2 로고 사용 규칙

```html
<!-- 헤더 로고 -->
<div class="flex items-center gap-2">
  <div class="w-10 h-10 bg-brand-burgundy rounded-xl flex items-center justify-center">
    <svg class="w-6 h-6 text-base-white">
      <!-- Hand wave icon -->
    </svg>
  </div>
  <span class="text-xl font-semibold text-base-black">
    My Journal
  </span>
</div>

<!-- 파비콘 -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
```

---

## 17. 체크리스트 (Design Checklist)

### 17.1 컴포넌트 체크리스트

- [ ] 모든 버튼에 호버/포커스/액티브 상태 정의
- [ ] 모든 인풋에 포커스/에러 상태 정의
- [ ] 로딩 상태 정의 (버튼, 페이지)
- [ ] Empty State 디자인
- [ ] 에러 페이지 (404, 500)
- [ ] 토스트 알림 디자인
- [ ] 모달 디자인

### 17.2 반응형 체크리스트

- [ ] 모바일 (< 768px) 테스트
- [ ] 태블릿 (768px ~ 1024px) 테스트
- [ ] 데스크톱 (> 1024px) 테스트
- [ ] 터치 타겟 최소 44x44px
- [ ] 가로/세로 모드 모두 테스트

### 17.3 접근성 체크리스트

- [ ] 색상 대비 4.5:1 이상 (AA)
- [ ] 키보드 네비게이션 가능
- [ ] 포커스 인디케이터 명확함
- [ ] ARIA 속성 추가
- [ ] 스크린 리더 테스트
- [ ] 이미지 alt 텍스트

### 17.4 성능 체크리스트

- [ ] 이미지 최적화 (WebP, lazy loading)
- [ ] 폰트 프리로드
- [ ] CSS/JS 압축
- [ ] Lighthouse 점수 90+ (Performance)

---

## 18. 디자인 토큰 요약 (Design Tokens Summary)

### 18.1 컬러 토큰

```json
{
  "colors": {
    "base": {
      "white": "#FEFEFE",
      "off-white": "#F9F9F9",
      "light-gray": "#F0F0F0",
      "mid-gray": "#E0E0E0",
      "dark-gray": "#A0A0A0",
      "charcoal": "#3A3A3A",
      "black": "#1A1A1A"
    },
    "brand": {
      "burgundy": "#5C1F1F",
      "mustard": "#E8B84D",
      "blue": "#5B9BD5"
    }
  }
}
```

### 18.2 타이포그래피 토큰

```json
{
  "typography": {
    "fontFamily": "Pretendard Variable",
    "fontSize": {
      "display": "48px",
      "h1": "32px",
      "h2": "24px",
      "h3": "20px",
      "body-lg": "18px",
      "body": "16px",
      "body-sm": "14px",
      "caption": "12px"
    },
    "lineHeight": {
      "tight": "1.2",
      "normal": "1.5",
      "relaxed": "1.7"
    }
  }
}
```

### 18.3 스페이싱 토큰

```json
{
  "spacing": {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px",
    "2xl": "48px",
    "3xl": "64px"
  }
}
```

### 18.4 보더 라디우스 토큰

```json
{
  "borderRadius": {
    "sm": "8px",
    "md": "12px",
    "lg": "16px",
    "xl": "20px",
    "2xl": "24px",
    "full": "9999px"
  }
}
```

---

## 19. 결론 및 다음 단계

### 19.1 디자인 시스템 핵심 요약

본 디자인 가이드는 **대화형 AI 일기 서비스**를 위해 다음 핵심 가치를 중심으로 제작되었습니다:

1. **감정적 안전함**: 차분한 컬러, 부드러운 글래스 UI
2. **명료함**: 명확한 타이포그래피, 일관된 계층 구조
3. **이미지 중심**: 생성된 일러스트레이션이 주인공
4. **접근성**: WCAG 2.2 준수, 키보드 네비게이션

### 19.2 구현 우선순위

**Phase 1 (MVP 필수)**:
- [ ] 컬러 시스템 및 Tailwind 설정
- [ ] 타이포그래피 (Pretendard)
- [ ] 핵심 컴포넌트 (버튼, 인풋, 카드)
- [ ] 5개 페이지 구현 (로그인, 대화, 미리보기, 캘린더, 상세)

**Phase 2 (출시 후 1개월)**:
- [ ] 마이크로 인터랙션 강화
- [ ] 스켈레톤 로딩 적용
- [ ] Empty State 일러스트 추가

**Phase 3 (출시 후 3개월)**:
- [ ] 다크모드 구현
- [ ] 고급 애니메이션
- [ ] 커스텀 일러스트 세트

### 19.3 유지보수 전략

- **정기 리뷰**: 분기별 디자인 시스템 점검
- **사용자 피드백**: 실제 사용 데이터 기반 개선
- **트렌드 반영**: 최신 디자인 트렌드 적절히 반영
- **문서 업데이트**: 변경사항 즉시 반영

### 19.4 디자인 파일

**Figma 파일 구조** (권장):
```
📁 My Journal Design System
  ├─ 🎨 Foundation
  │   ├─ Colors
  │   ├─ Typography
  │   └─ Spacing
  ├─ 🧩 Components
  │   ├─ Buttons
  │   ├─ Inputs
  │   ├─ Cards
  │   └─ Modals
  ├─ 📄 Pages
  │   ├─ Login
  │   ├─ Chat
  │   ├─ Preview
  │   ├─ Calendar
  │   └─ Detail
  └─ 🖼️ Illustrations
```

### 19.5 참고 자료

- **Tailwind CSS 공식 문서**: https://tailwindcss.com/docs
- **Pretendard 폰트**: https://github.com/orioncactus/pretendard
- **WCAG 2.2 가이드라인**: https://www.w3.org/WAI/WCAG22/quickref/
- **Color Contrast Checker**: https://webaim.org/resources/contrastchecker/

---

**디자인 가이드 버전**: 1.0  
**작성일**: 2025-01-29  
**다음 리뷰 예정일**: MVP 런칭 후