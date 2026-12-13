// Service worker Gluhar market: системные уведомления и push, когда сайт закрыт
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Пришёл push с сервера (send-push)
self.addEventListener('push', e => {
  let d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(err){}
  e.waitUntil(
    self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
      // если сайт открыт и виден, он сам покажет сообщение внутри — системный пуш не нужен
      if(list.some(c => c.visibilityState === 'visible') && d.tag !== 'test') return; // тестовый пуш показываем всегда
      return self.registration.showNotification(d.title || 'Gluhar market', {
        body: d.body || 'Новое сообщение',
        tag: d.tag || 'glmk-msg',
        renotify: true
      });
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for(const c of list){ if('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
