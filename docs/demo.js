document.querySelectorAll('h3[id^="example-"]').forEach((el, index) => {
  el.insertAdjacentHTML('afterbegin', `<a href="#${el.getAttribute('id')}">#</a> Example ${index + 1} - `);
});

document.querySelectorAll('.card').forEach(el => {
  el.insertAdjacentHTML(
    'afterend',
    `<div class="back-top"><a href="#"><span aria-hidden="true">↑</span> Back to top</a></div>`
  );
});

const url = window.location.href;
const isLocalhost = url.includes('127.0.0.1') || url.includes('localhost');
const componentUrl = isLocalhost ? '../dist/clipboard-copy-defined.js' : './lib/clipboard-copy-defined.js';

await import(componentUrl);

document.addEventListener('clipboard-copy-success', evt => {
  console.log('clipboard-copy-success', evt);
});

document.addEventListener('clipboard-copy-error', evt => {
  console.log('clipboard-copy-error', evt);
});
