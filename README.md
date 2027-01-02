# Jaymark Fernandez · E-commerce development

[Live portfolio](https://jaymarkf.github.io/) · [Storefront projects](https://jaymarkf.github.io/#work) · [Automation examples](https://jaymarkf.github.io/#automation)

## Selected storefront projects

- **Carpe Diem Markers** — A Shopify collection displays 24 individually managed colors on one page.
- **Robustos** — BigCommerce product card options and a custom Klaviyo restock signup.
- **ACLA Store** — A purchase panel updates the SKU and price for the selected tool or replacement part.

The separate automation examples use sample data and run locally in the browser.

## Run locally

Clone this repository and run `python -m http.server 8000` from the project root. Open http://localhost:8000 in a modern browser. There are no build dependencies.

- [index.html](index.html) contains the responsive layout, device previews, storefront case studies and canvas animation. The pause control and system motion preference affect the canvas.
- [workflows.js](workflows.js) computes available stock and net sales in integer cents. The product draft tool uses the browser's on-device language model when available and labels its template fallback.

## Check the calculations

Run the following with Node.js in the project directory.

```js
const assert = require('node:assert/strict');
const {reconcile, report, sample} = require('./workflows.js');
assert.deepEqual(reconcile(32, 7, 21), {available:25, delta:4, shortage:0});
assert.equal(reconcile(3, 6, 10).shortage, 3);
assert.equal(report(sample).net, 6000);
assert.equal(report([]).net, 0);
```

## More code

[BigCommerce custom widgets](https://github.com/Jaymarkf/CustomWidgetBigcommerce)
