console.log('Environment check:');
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('NODE_ENV:', import.meta.env.NODE_ENV);
console.log('Base URL would be:', import.meta.env.VITE_API_URL || 'http://localhost:5000/api');
