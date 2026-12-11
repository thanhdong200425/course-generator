import React, { useState, useEffect } from 'react';
import { Button } from '@heroui/react';

export const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const container = document.getElementById('dashboard-main-content');
    if (!container) return;

    const toggleVisibility = () => {
      setIsVisible(container.scrollTop > 300);
    };

    container.addEventListener('scroll', toggleVisibility);
    return () => container.removeEventListener('scroll', toggleVisibility);
  }, []);

  if (!isVisible) return null;

  const scrollToTop = () => {
    const container = document.getElementById('dashboard-main-content');
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <Button
      isIconOnly
      variant="primary"
      size="lg"
      className="fixed bottom-8 right-8 z-[100] rounded-full shadow-2xl bg-blue-600 hover:bg-blue-700 transition-all"
      onPress={scrollToTop}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
    </Button>
  );
};
