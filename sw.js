const CACHE_NAME = 'asetsync-cache-v5'; // Diupdate ke versi 5 menyesuaikan versi Pro 3.1

// Daftar file yang WAJIB di-cache untuk mode 100% Offline Bulletproof
const urlsToCache = [
    './',
    './index.html',
    './manifest.json',
    './dokumentasi.html',
    // Cache Libraries
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    'https://unpkg.com/lucide@latest',
    'https://cdn.jsdelivr.net/npm/chart.js',
    // Cache Fonts
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// Install Event - Melakukan Caching awal
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
    // Memaksa SW aktif segera setelah instalasi
    self.skipWaiting(); 
});

// Fetch Event - Menggunakan strategi Cache-First (Offline First Bulletproof)
self.addEventListener('fetch', event => {
    // Abaikan requests dari chrome-extension atau skema aneh lainnya
    if (!event.request.url.startsWith('http')) return;

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Jika file ditemukan di Cache, kembalikan (Cepat & Offline)
                if (response) {
                    return response;
                }
                
                // Jika tidak ada di cache, ambil dari network
                return fetch(event.request).then(
                    response => {
                        // Pastikan response valid sebelum di cache
                        if(!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }

                        // Clone response karena response stream hanya bisa dibaca sekali
                        var responseToCache = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    }
                ).catch(() => {
                    // Fallback jika network gagal dan file tidak ada di cache
                    // (Berguna jika misal user navigasi ke halaman yg belum ter-cache saat offline)
                    if (event.request.mode === 'navigate') {
                        return caches.match('./index.html');
                    }
                });
            })
    );
});

// Activate Event - Menghapus cache versi lama jika ada update
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName); // Hapus cache lama
                    }
                })
            );
        })
    );
    self.clients.claim();
});