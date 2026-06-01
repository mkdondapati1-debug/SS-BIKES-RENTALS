/* ==========================================
   SS BIKES RENTALS
   SERVICE WORKER
========================================== */

const CACHE_NAME =
"ssbikes-cache-v1.0.0";

const ASSETS = [

"./",
"./index.html",
"./dashboard.html",
"./booking.html",
"./bikes.html",
"./customers.html",
"./invoice.html",
"./invoice-search.html",
"./earnings.html",
"./alerts.html",
"./blacklist.html",
"./settings.html",

"./css/style.css",

"./js/db.js",
"./js/auth.js",
"./js/app.js",
"./js/dashboard.js",
"./js/bikes.js",
"./js/booking.js",
"./js/customers.js",
"./js/invoice.js",
"./js/invoice-search.js",
"./js/earnings.js",
"./js/alerts.js",
"./js/blacklist.js",
"./js/settings.js",

"./manifest.json",

"./assets/images/background.jpg",
"./assets/images/default-bike.jpg",
"./assets/images/dvm-profile.jpg",

"./assets/icons/icon-192.png",
"./assets/icons/icon-512.png",

"./assets/music/background.mp3"

];

/* ==========================================
   INSTALL
========================================== */

self.addEventListener(
"install",
event=>{

event.waitUntil(

caches.open(
CACHE_NAME
)
.then(cache=>{

console.log(
"Cache Created"
);

return cache.addAll(
ASSETS
);

})

);

self.skipWaiting();

}
);

/* ==========================================
   ACTIVATE
========================================== */

self.addEventListener(
"activate",
event=>{

event.waitUntil(

caches.keys()
.then(keys=>{

return Promise.all(

keys.map(key=>{

if(
key !== CACHE_NAME
){

console.log(
"Old Cache Deleted",
key
);

return caches.delete(
key
);

}

})

);

})

);

self.clients.claim();

}
);

/* ==========================================
   FETCH
========================================== */

self.addEventListener(
"fetch",
event=>{

event.respondWith(

caches.match(
event.request
)
.then(response=>{

if(response){

return response;

}

return fetch(
event.request
)
.then(networkResponse=>{

const responseClone =
networkResponse.clone();

caches.open(
CACHE_NAME
)
.then(cache=>{

cache.put(
event.request,
responseClone
);

});

return networkResponse;

})
.catch(()=>{

if(
event.request.mode ===
"navigate"
){

return caches.match(
"./index.html"
);

}

});

})

);

}
);

/* ==========================================
   BACKGROUND SYNC
========================================== */

self.addEventListener(
"sync",
event=>{

if(
event.tag ===
"sync-bookings"
){

console.log(
"Background Sync Triggered"
);

}

}
);

/* ==========================================
   PUSH NOTIFICATIONS
========================================== */

self.addEventListener(
"push",
event=>{

const options = {

body:
"SS BIKES RENTALS Notification",

icon:
"./assets/icons/icon-192.png",

badge:
"./assets/icons/icon-192.png"

};

event.waitUntil(

self.registration.showNotification(
"SS BIKES RENTALS",
options
)

);

}
);

/* ==========================================
   NOTIFICATION CLICK
========================================== */

self.addEventListener(
"notificationclick",
event=>{

event.notification.close();

event.waitUntil(

clients.openWindow(
"./dashboard.html"
)

);

}
);

/* ==========================================
   READY
========================================== */

console.log(
"SS BIKES RENTALS Service Worker Ready"
);

