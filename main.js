/* main.js — scroll reveal, nav scroll state and code copy buttons */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll reveal: add .visible to .reveal elements when they enter viewport */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && !prefersReduced && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    /* Fallback: show everything immediately */
    reveals.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* Nav scroll state: add border shadow when scrolled past top */
  var nav = document.querySelector('.page-header');
  if (nav && 'IntersectionObserver' in window) {
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;';
    document.body.prepend(sentinel);

    var navObserver = new IntersectionObserver(function (entries) {
      nav.classList.toggle('scrolled', !entries[0].isIntersecting);
    });
    navObserver.observe(sentinel);
  }

  /* Copy buttons on code blocks in posts */
  var blocks = document.querySelectorAll('.post-content pre');
  if (blocks.length && navigator.clipboard) {
    blocks.forEach(function (pre) {
      var wrapper = document.createElement('div');
      wrapper.className = 'code-block';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.textContent = 'Copy';
      wrapper.appendChild(button);

      var announcer = document.createElement('span');
      announcer.className = 'visually-hidden';
      announcer.setAttribute('aria-live', 'polite');
      wrapper.appendChild(announcer);

      var reset;
      button.addEventListener('click', function () {
        var code = pre.querySelector('code') || pre;
        navigator.clipboard.writeText(code.innerText.replace(/\n$/, '')).then(function () {
          button.textContent = 'Copied';
          announcer.textContent = 'Code copied to clipboard';
        }, function () {
          button.textContent = 'Failed';
          announcer.textContent = 'Could not copy code';
        }).then(function () {
          clearTimeout(reset);
          reset = setTimeout(function () {
            button.textContent = 'Copy';
            announcer.textContent = '';
          }, 2000);
        });
      });
    });
  }

  /* Copy-link button in the post share bar */
  var shareCopy = document.querySelector('.post-share-copy');
  if (shareCopy && navigator.clipboard) {
    var shareAnnouncer = shareCopy.nextElementSibling;
    var shareReset;
    shareCopy.hidden = false;
    shareCopy.addEventListener('click', function () {
      navigator.clipboard.writeText(shareCopy.dataset.url).then(function () {
        shareCopy.textContent = 'Copied';
        shareAnnouncer.textContent = 'Link copied to clipboard';
      }, function () {
        shareCopy.textContent = 'Failed';
        shareAnnouncer.textContent = 'Could not copy link';
      }).then(function () {
        clearTimeout(shareReset);
        shareReset = setTimeout(function () {
          shareCopy.textContent = 'Copy link';
          shareAnnouncer.textContent = '';
        }, 2000);
      });
    });
  }
})();
