/* Upload check: asks for every file this build needs and names the ones that aren't on the server. */
(function () {
  'use strict';
  var o = document.querySelector('[data-out]'), t = document.querySelector('[data-sum]'), miss = [], n = 0;
  fetch('files.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (L) {
    var q = L.slice(); function next() { var f = q.shift(); if (!f) return Promise.resolve(); return fetch(f, { method: 'HEAD', cache: 'no-store' }).then(function (r) { if (!r.ok) miss.push(f); }, function () { miss.push(f); }).then(function () { t.textContent = 'Checking ' + (++n) + ' of ' + L.length; return next(); }); }
    return Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(next)).then(function () {
      if (!miss.length) { t.textContent = 'All ' + L.length + ' files are here.'; o.textContent = 'Nothing to fix. If a page still looks wrong, hold Ctrl and Shift and press R.'; return; }
      var by = {}; miss.sort().forEach(function (f) { var k = f.indexOf('/') > 0 ? f.split('/')[0] + ' folder' : 'top level'; (by[k] = by[k] || []).push(f); }); t.textContent = miss.length + ' of ' + L.length + ' files are missing.'; o.textContent = ''; Object.keys(by).forEach(function (k) { var h = document.createElement('h2'), u = document.createElement('ul'); h.textContent = k + ': ' + by[k].length + ' missing'; by[k].forEach(function (f) { var l = document.createElement('li'); l.textContent = f; u.appendChild(l); }); o.appendChild(h); o.appendChild(u); });
    }); }).catch(function () { t.textContent = 'files.json is missing.'; o.textContent = 'Upload it with the other top-level files, then refresh this page.'; });
})();
