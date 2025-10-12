export const SESSION_TIMEOUT = 7 * 60 * 60 * 1000; // 7 hours

export const startSessionTimer = (onTimeout) => {
  let timeoutId;
  
  const resetTimer = () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(onTimeout, SESSION_TIMEOUT);
  };

  // Event listeners
  window.addEventListener('load', resetTimer);
  window.addEventListener('mousemove', resetTimer);
  window.addEventListener('keypress', resetTimer);
  
  // Cleanup function
  return () => {
    clearTimeout(timeoutId);
    window.removeEventListener('load', resetTimer);
    window.removeEventListener('mousemove', resetTimer);
    window.removeEventListener('keypress', resetTimer);
  };
};

// Usage in App component:
// useEffect(() => {
//   const cleanup = startSessionTimer(() => {
//     localStorage.clear();
//     navigate('/login?session=expired');
//   });
//   return cleanup;
// }, []);
