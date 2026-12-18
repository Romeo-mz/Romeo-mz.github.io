/* blog.js — search, tag filters and sorting for the server-rendered post list on /blog/ */
(function () {
  'use strict';

  var container = document.getElementById('blogArticles');
  var searchInput = document.getElementById('blogSearch');
  var sortSelect = document.getElementById('sortBy');
  var noResults = document.getElementById('blogNoResults');
  var status = document.getElementById('blogResultsStatus');
  if (!container || !searchInput || !sortSelect) return;

  var tagButtons = Array.prototype.slice.call(document.querySelectorAll('.tag-filter-btn'));
  var items = Array.prototype.map.call(container.querySelectorAll('.blog-article-card'), function (el, index) {
    return {
      el: el,
      index: index,
      title: el.querySelector('.blog-article-title').textContent,
      excerpt: el.querySelector('.blog-article-excerpt').textContent,
      tags: (el.getAttribute('data-tags') || '').split('|').filter(Boolean),
      date: el.getAttribute('data-date') || '',
      readTime: parseInt(el.getAttribute('data-read-time'), 10) || 0
    };
  });

  var fuse = typeof Fuse === 'function' ? new Fuse(items, {
    keys: [{ name: 'title', weight: 2 }, { name: 'excerpt', weight: 1 }, { name: 'tags', weight: 1.5 }],
    threshold: 0.4,
    ignoreLocation: true,
    minMatchCharLength: 2
  }) : null;

  var activeTags = [];

  function search(query) {
    if (query.length < 2) return items.slice();
    if (fuse) return fuse.search(query).map(function (r) { return r.item; });
    var needle = query.toLowerCase();
    return items.filter(function (it) {
      return (it.title + ' ' + it.excerpt + ' ' + it.tags.join(' ')).toLowerCase().indexOf(needle) > -1;
    });
  }

  function compare(a, b, by) {
    if (by === 'readTime') return b.readTime - a.readTime;
    return b.date < a.date ? -1 : b.date > a.date ? 1 : 0;
  }

  function updateUrl(query) {
    if (!window.history || !window.history.replaceState) return;
    var params = new URLSearchParams();
    if (query) params.set('q', query);
    activeTags.forEach(function (t) { params.append('tag', t); });
    var qs = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
  }

  function apply() {
    var query = searchInput.value.trim();
    var list = search(query);

    if (activeTags.length) {
      list = list.filter(function (it) {
        return activeTags.some(function (t) { return it.tags.indexOf(t) > -1; });
      });
    }

    var sort = sortSelect.value.split('-');
    list.sort(function (a, b) {
      var cmp = compare(a, b, sort[0]);
      if (sort[1] !== 'desc') cmp = -cmp;
      return cmp || a.index - b.index;
    });

    var shown = new Set(list);
    items.forEach(function (it) {
      if (!shown.has(it)) {
        it.el.hidden = true;
        container.appendChild(it.el);
      }
    });
    list.forEach(function (it) {
      it.el.hidden = false;
      container.appendChild(it.el);
    });

    noResults.hidden = list.length > 0;
    status.textContent = list.length === 0 ? 'No posts found.' : list.length + ' post' + (list.length === 1 ? '' : 's') + ' shown.';
    updateUrl(query);
  }

  function setTag(button, on) {
    var tag = button.getAttribute('data-tag');
    var i = activeTags.indexOf(tag);
    if (on && i === -1) activeTags.push(tag);
    if (!on && i > -1) activeTags.splice(i, 1);
    button.classList.toggle('active', on);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  tagButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setTag(button, button.getAttribute('aria-pressed') !== 'true');
      apply();
    });
  });

  var timer;
  searchInput.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(apply, 250);
  });
  sortSelect.addEventListener('change', apply);

  var params = new URLSearchParams(window.location.search);
  var initialTags = params.getAll('tag');
  if (params.get('q')) searchInput.value = params.get('q');
  tagButtons.forEach(function (button) {
    if (initialTags.indexOf(button.getAttribute('data-tag')) > -1) setTag(button, true);
  });
  if (initialTags.length || params.get('q')) apply();
})();
