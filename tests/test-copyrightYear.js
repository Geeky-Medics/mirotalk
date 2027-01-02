'use strict';

// npx mocha tests/test-copyrightYear.js

const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const viewsDir = path.join(__dirname, '../public/views');
const brandScript = fs.readFileSync(path.join(__dirname, '../public/js/brand.js'), 'utf8');

describe('Footer copyright year', () => {
    const pages = fs
        .readdirSync(viewsDir)
        .filter((file) => file.endsWith('.html'))
        .map((file) => [file, fs.readFileSync(path.join(viewsDir, file), 'utf8')])
        .filter(([, html]) => html.includes('&copy;'));

    for (const [file, html] of pages) {
        it(`follows the current year in ${file}`, () => {
            const dom = new JSDOM(html, { url: 'https://example.com', runScripts: 'outside-only' });
            try {
                dom.window.console.log = () => {};
                dom.window.sessionStorage.setItem('brandData', '{}');
                dom.window.Date.prototype.getFullYear = () => 2042;
                dom.window.eval(brandScript);
                const copyright = dom.window.document.querySelector('.footer-copyright').textContent;
                assert.match(copyright.trim(), /^© 2042 MiroTalk\b/);
                assert.match(html, /<script defer src="[^"]*\/js\/brand\.js">/);
            } finally {
                dom.window.close();
            }
        });
    }
});
