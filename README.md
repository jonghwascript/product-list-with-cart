# Frontend Mentor - Product list with cart solution

This is a solution to the [Product list with cart challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/product-list-with-cart-5MmqLVAp_d). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

This was my first React project. I built it step by step to learn React, from components and props to state, refs and effects, and then styled it with plain CSS.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
  - [Run locally](#run-locally)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- Add items to the cart and remove them
- Increase/decrease the number of items in the cart
- See an order confirmation modal when they click "Confirm Order"
- Reset their selections when they click "Start New Order"
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page

### Screenshot

![Desktop view with three products in the cart](./screenshot.jpg)

### Links

- Challenge URL: [Product list with cart on Frontend Mentor](https://www.frontendmentor.io/challenges/product-list-with-cart-5MmqLVAp_d)
- Solution URL: [github.com/jonghwascript/product-list-with-cart](https://github.com/jonghwascript/product-list-with-cart)
- Live Site URL: [jonghwascript.github.io/product-list-with-cart](https://jonghwascript.github.io/product-list-with-cart/)

### Run locally

```bash
npm install
npm run dev     # start the dev server
npm run lint    # check the code with ESLint
npm run build   # build for production
```

## My process

### Built with

- Semantic HTML5 markup
- CSS custom properties (design tokens)
- Flexbox and CSS Grid
- Mobile-first workflow
- BEM naming for class names
- [React 19](https://react.dev/) - JS library
- [Vite](https://vite.dev/) - Dev server and build tool
- Native `<dialog>` element for the modal

### What I learned

#### 1. Keep state in one place and derive the rest

The cart is a single object in `App`: `{ "Product name": quantity }`. The list of cart items, the total count and the order total are not stored in state. They are calculated from `cart` on every render, so they can never get out of sync.

```jsx
const [cart, setCart] = useState({});

const cartItems = Object.entries(cart).map(([name, quantity]) => {
  const product = products.find((p) => p.name === name);
  const price = Number(product?.price ?? 0);
  return { name, quantity, price, totalPrice: quantity * price };
});
const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
const orderTotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
```

At first, `Cart` and `ConfirmOrder` each did this calculation. I moved it up to `App` so it runs once and the children only receive the results.

I also learned to update objects immutably (`{ ...prev, [name]: next }`), and that `setX` only schedules the next render. Inside the current render the old value stays the same, like a snapshot.

#### 2. A real modal with `useEffect` and `showModal()`

The `open` attribute only shows a `<dialog>` in place. To get a real modal (focus trap, backdrop, Esc to close), you need to call `showModal()`. During render the DOM element does not exist yet, so the call goes in `useEffect`, which runs after React has updated the DOM.

```jsx
useEffect(() => {
  dialogRef.current?.showModal();
}, []);

<dialog ref={dialogRef} onClose={onCloseDialog}>
```

Pressing Esc closes the dialog in the browser, but React state would still say "open". Listening to `onClose` keeps the two in sync.

#### 3. Managing focus for keyboard users

When the focused element disappears, focus falls back to `<body>` and keyboard users lose their place. I checked this with `document.activeElement` in the console and then moved focus on purpose:

- Quantity reaches 0 → focus moves back to "Add to Cart"
- An item is removed from the cart → focus moves to the next item's remove button, then the previous one, then the cart heading
- "Start New Order" → focus moves to the page heading

There are many remove buttons, so I kept them in a ref object with a ref callback. The cleanup function removes a button from the object when it leaves the DOM.

```jsx
function handleRemove(name, index) {
  // Decide where focus goes *before* the item is removed
  const nextName = cartItems[index + 1]?.name ?? cartItems[index - 1]?.name;

  flushSync(() => onRemoveFromCart(name)); // update the DOM right now

  const nextButton = removeButtonsRef.current[nextName];
  if (nextButton) nextButton.focus();
  else headingRef.current.focus(); // the heading has tabIndex={-1}
}

<button
  ref={(button) => {
    removeButtonsRef.current[name] = button;
    return () => {
      delete removeButtonsRef.current[name];
    };
  }}
>
```

I also learned that an inline ref callback runs again on every render (cleanup, then setup). That is fine as long as running it again gives the same result.

#### 4. Choosing breakpoints by doing the math

At 1024px, with the cart beside the list, three columns would make each card only 160px wide:

```
1024 − 80 (padding) − 32 (gap) − 384 (cart) = 528px for the products
3 columns: (528 − 48) / 3 = 160px
2 columns: (528 − 24) / 2 = 252px  ← almost the same as the desktop design (250.67px)
```

So the layout uses 1 column on mobile, 3 on tablet, 2 from 1024px (cart on the right) and 3 again from 1200px. `grid-template-areas` made the layout easy to read:

```css
@media (min-width: 64rem) {
  .page {
    grid-template-areas:
      "title cart"
      "list  cart";
    grid-template-columns: 1fr 24rem;
  }
}
```

#### 5. CSS details I want to remember

- **Visual order should match DOM order.** I moved the "Add to Cart" button into the markup right after the image instead of reordering it with CSS, so the Tab order matches what you see.
- **Avoid layout shift.** The product image always has a `2px solid transparent` border, and the selected state only changes its color.
- **Only set `display` on an open dialog.** `.order-confirm { display: flex }` would override the browser's `display: none` for a closed dialog, so I used `.order-confirm[open]`.
- **Ellipsis inside flex needs `min-width: 0`.** Flex items don't shrink below their content by default.
- **Inline SVG + `currentColor`.** Icons loaded with `<img>` can't be recolored. Inline SVG with `fill="currentColor"` follows the button's `color` on hover.
- **`@media (hover: hover)` and `:focus-visible`.** Hover styles only on devices that can hover, and focus rings only for keyboard navigation, with enough contrast against every background.

#### 6. Naming with BEM

Blocks: `product-list`, `product-card` (with a `--selected` modifier), `cart`, `order-confirm`, and `primary-btn`, which is mixed into both the "Confirm Order" and "Start New Order" buttons. Giving the modal its own block, instead of reusing `cart__` classes, means changing one won't break the other.

### Continued development

- **`useEffect`**: I understand the basic pattern (sync with the DOM after render, dependency arrays, cleanup), but I want more practice deciding when an effect is really needed.
- **Focus management**: I want to keep testing with a keyboard and a screen reader, and compare different choices. For example, after "Start New Order", is the page heading or the cart heading the better place for focus?
- **Data validation**: decide how much to trust `data.json` (for example, checking that `price` is a number).
- **Small refactors**: a shared helper for formatting prices like `$0.00`, which is repeated in several places.

### Useful resources

- [React docs - Manipulating the DOM with Refs](https://react.dev/learn/manipulating-the-dom-with-refs#how-to-manage-a-list-of-refs-using-a-ref-callback) - The ref callback pattern I used for the list of remove buttons.
- [React docs - Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects) - Helped me understand when `useEffect` runs and why StrictMode runs it twice in development.
- [MDN - `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) - The difference between the `open` attribute and `showModal()`.

### AI Collaboration

I used **Claude (Claude Code)** as a React mentor throughout the project.

- **How I used it**: Claude explained concepts with the "why", asked me to predict before trying things, and suggested experiments (temporary `console.log`, checking `document.activeElement`). For many steps I asked it to make the edits one small piece at a time, then checked each piece in the browser before moving on. It also helped me collect design values from Figma, plan the CSS steps and write commit messages.
- **What worked well**: Breaking big tasks (focus management, BEM, CSS) into small steps that I could verify. The "predict → experiment → compare" habit helped me understand things like ref callbacks running on every render.
- **What didn't**: A horizontal scrollbar appeared during development and looked like a CSS bug. A hard refresh fixed it, because Vite's hot reload had kept some old state. Now I refresh first before debugging.

## Author

- Frontend Mentor - [@jonghwascript](https://www.frontendmentor.io/profile/jonghwascript)
