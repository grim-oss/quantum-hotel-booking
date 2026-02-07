// Quantum-enhanced service worker registration
const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
  window.location.hostname === '[::1]' ||
  window.location.hostname.match(
    /^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/
  )
);

interface Config {
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
}

export function register(config?: Config) {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const publicUrl = new URL(import.meta.env.VITE_APP_URL as string, window.location.href);
    
    if (publicUrl.origin !== window.location.origin) {
      return;
    }

    window.addEventListener('load', () => {
      const swUrl = `${import.meta.env.BASE_URL || ''}/quantum-service-worker.js`;

      if (isLocalhost) {
        // Localhost service worker check
        checkValidServiceWorker(swUrl, config);

        // Log localhost status
        console.log('⚛️ Quantum Service Worker running in localhost mode');
      } else {
        // Production service worker registration
        registerValidSW(swUrl, config);
      }
    });
  }
}

function registerValidSW(swUrl: string, config?: Config) {
  navigator.serviceWorker
    .register(swUrl)
    .then((registration) => {
      // Quantum service worker enhancement
      enhanceServiceWorker(registration);
      
      registration.onupdatefound = () => {
        const installingWorker = registration.installing;
        if (installingWorker == null) {
          return;
        }
        
        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              // New content available
              console.log('🔄 New quantum content available');
              
              // Show update notification
              showUpdateNotification(registration);
              
              if (config && config.onUpdate) {
                config.onUpdate(registration);
              }
            } else {
              // Content cached for offline use
              console.log('✅ Quantum content cached for offline use');
              
              if (config && config.onSuccess) {
                config.onSuccess(registration);
              }
            }
          }
        };
      };
    })
    .catch((error) => {
      console.error('❌ Error during quantum service worker registration:', error);
    });
}

function checkValidServiceWorker(swUrl: string, config?: Config) {
  fetch(swUrl, {
    headers: { 'Service-Worker': 'script' },
  })
    .then((response) => {
      const contentType = response.headers.get('content-type');
      if (
        response.status === 404 ||
        (contentType != null && contentType.indexOf('javascript') === -1)
      ) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.unregister().then(() => {
            window.location.reload();
          });
        });
      } else {
        registerValidSW(swUrl, config);
      }
    })
    .catch(() => {
      console.log('🌐 No internet connection. Quantum app running in offline mode.');
    });
}

function enhanceServiceWorker(registration: ServiceWorkerRegistration) {
  // Add quantum properties to service worker
  (registration as any).quantum = {
    version: import.meta.env.VITE_APP_VERSION,
    timestamp: Date.now(),
    capabilities: ['entanglement', 'superposition', 'teleportation']
  };
  
  // Quantum sync registration
  if ('sync' in registration) {
    registration.sync.register('quantum-sync')
      .then(() => console.log('✅ Quantum sync registered'))
      .catch(console.error);
  }
  
  // Periodic sync for quantum updates
  if ('periodicSync' in registration) {
    (registration as any).periodicSync.register('quantum-updates', {
      minInterval: 24 * 60 * 60 * 1000 // 24 hours
    }).then(() => console.log('✅ Quantum periodic sync registered'));
  }
  
  // Quantum push notifications
  if ('pushManager' in registration) {
    checkPushSubscription(registration);
  }
}

async function checkPushSubscription(registration: ServiceWorkerRegistration) {
  const subscription = await registration.pushManager.getSubscription();
  
  if (!subscription) {
    try {
      const newSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          import.meta.env.VITE_PUSH_PUBLIC_KEY || ''
        )
      });
      
      console.log('✅ Quantum push notifications subscribed');
      
      // Send subscription to server
      await sendSubscriptionToServer(newSubscription);
      
    } catch (error) {
      console.log('⚠️ Push notifications not supported:', error);
    }
  }
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function sendSubscriptionToServer(subscription: PushSubscription) {
  try {
    await fetch(`${import.meta.env.VITE_API_URL}/push/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(subscription),
    });
  } catch (error) {
    console.error('Failed to send push subscription:', error);
  }
}

function showUpdateNotification(registration: ServiceWorkerRegistration) {
  const notification = document.createElement('div');
  notification.className = 'quantum-update-notification';
  notification.innerHTML = `
    <div class="update-content">
      <div class="update-icon">⚛️</div>
      <div class="update-text">
        <h3>Quantum Update Available</h3>
        <p>A new version of the quantum hotel booking system is available.</p>
      </div>
      <div class="update-actions">
        <button class="update-now">Update Now</button>
        <button class="update-later">Later</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Handle update actions
  notification.querySelector('.update-now')?.addEventListener('click', () => {
    registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
  });
  
  notification.querySelector('.update-later')?.addEventListener('click', () => {
    notification.remove();
  });
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error(error.message);
      });
  }
}

// Export quantum service worker utils
export const QuantumServiceWorker = {
  register,
  unregister,
  checkForUpdates: () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        registration.update();
      });
    }
  },
  getRegistration: async () => {
    if ('serviceWorker' in navigator) {
      return await navigator.serviceWorker.ready;
    }
    return null;
  },
  clearCache: async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      
      // Clear all caches
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
      
      // Unregister service worker
      await registration.unregister();
      
      // Reload page
      window.location.reload();
    }
  }
};