import { Suspense } from 'react';
import { DiaryDetailPage } from '@/views/diary-detail-page';

export default function DiaryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-muted-foreground">일기를 불러오는 중...</p>
          </div>
        </div>
      }
    >
      <DiaryDetailPage />
    </Suspense>
  );
}
