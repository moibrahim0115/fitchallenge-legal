/* If a confirmation email lands on home / terms / privacy, send it to auth.html. */
(function () {
  if (/\/auth\.html$/i.test(location.pathname)) return;
  var query = new URLSearchParams(location.search);
  var hash = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
  var type = String(query.get('type') || hash.get('type') || '').toLowerCase();
  var error = query.get('error') || hash.get('error');
  var token =
    query.get('code') ||
    query.get('token') ||
    query.get('token_hash') ||
    hash.get('access_token') ||
    hash.get('refresh_token');
  var isAuthType = /^(signup|invite|recovery|magiclink|magic_link|email_change|email)$/.test(
    type,
  );
  if (!error && !token && !isAuthType) return;
  location.replace('auth.html' + location.search + location.hash);
})();
