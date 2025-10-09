const CACHE_NAME = 'gramconnect-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        return fetch(event.request).then((response) => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        }).catch(() => {
          // Return offline page if network fails
          return caches.match('/offline.html');
        });
      })
  );
});

// Push notification event
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'GramConnect Notification';
  
  // Weather alert specific handling
  const isWeatherAlert = data.type === 'weather_alert';
  const severity = data.severity || 'medium';
  
  // Severity-based icons and vibration patterns
  const severityConfig = {
    severe: {
      icon: '🚨',
      vibrate: [300, 100, 300, 100, 300],
      requireInteraction: true
    },
    high: {
      icon: '⚠️',
      vibrate: [200, 100, 200],
      requireInteraction: true
    },
    medium: {
      icon: '🌧️',
      vibrate: [200, 100],
      requireInteraction: false
    },
    low: {
      icon: 'ℹ️',
      vibrate: [100],
      requireInteraction: false
    }
  };
  
  const config = severityConfig[severity] || severityConfig.medium;
  
  const options = {
    body: data.body || data.description || 'You have a new notification',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    data: {
      url: data.url || (isWeatherAlert ? '/weather' : '/'),
      ...data
    },
    vibrate: config.vibrate,
    tag: data.tag || (isWeatherAlert ? 'weather-alert' : 'notification'),
    requireInteraction: config.requireInteraction,
    actions: isWeatherAlert ? [
      { action: 'view', title: 'View Details', icon: '/icon-192.png' },
      { action: 'dismiss', title: 'Dismiss', icon: '/icon-192.png' }
    ] : [],
    image: data.image || null,
    timestamp: Date.now()
  };

  event.waitUntil(
    self.registration.showNotification(`${config.icon} ${title}`, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'dismiss') {
    return;
  }
  
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Check if there's already a window open
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }
        // If not, open a new window
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Background sync for offline weather data
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-weather-data') {
    event.waitUntil(syncWeatherData());
  }
});

async function syncWeatherData() {
  try {
    // Fetch latest weather data when back online
    const response = await fetch('/api/weather/live?location=Palakkad');
    const data = await response.json();
    
    // Store in cache
    const cache = await caches.open(CACHE_NAME);
    await cache.put('/api/weather/live', new Response(JSON.stringify(data)));
    
    console.log('Weather data synced successfully');
  } catch (error) {
    console.error('Failed to sync weather data:', error);
  }
}
