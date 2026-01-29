'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { useSessionStore } from '@/entities/chat-session';

/**
 * Floating action button to create a new diary session
 */
export function CreateDiaryButton() {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);

  const handleClick = () => {
    console.log('일기 작성 시작');
    // Set today's date in the session store
    const today = format(new Date(), 'yyyy-MM-dd');
    setSession('', today); // Empty session ID, will be created in chat page
    router.push('/chat');
  };

  return (
    <button
      onClick={handleClick}
      style={{
        position: 'fixed',
        bottom: '32px',
        right: '32px',
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: '#8B4355',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        fontSize: '32px',
        fontWeight: 'bold',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#6d3443';
        e.currentTarget.style.transform = 'scale(1.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#8B4355';
        e.currentTarget.style.transform = 'scale(1)';
      }}
      aria-label="새 일기 쓰기"
    >
      +
    </button>
  );
}
