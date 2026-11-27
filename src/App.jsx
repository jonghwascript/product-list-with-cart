import products from "../data.json";
import { useState, useRef, useEffect } from "react";
import { flushSync } from "react-dom";

function ProductCard({
  category,
  name,
  price,
  image,
  quantity,
  onAddToCart,
  onDecreaseQuantity,
}) {
  const { mobile, tablet, desktop } = image;
  const incrementRef = useRef(null);
  const addToCartRef = useRef(null);

  function addQuantity() {
    flushSync(() => {
      onAddToCart(name);
    });
    incrementRef.current.focus();
  }

  function decreaseQuantity() {
    flushSync(() => {
      onDecreaseQuantity(name);
    });

    if (quantity === 1) {
      addToCartRef.current.focus();
    }
  }

  return (
    <li
      className={
        quantity > 0 ? "product-card product-card--selected" : "product-card"
      }
    >
      <div className="product-card__media">
        <picture>
          <source
            media="(min-width: 1024px)"
            srcSet={desktop}
          />
          <source
            media="(min-width: 768px)"
            srcSet={tablet}
          />
          <img
            className="product-card__image"
            src={mobile}
            alt=""
          />
        </picture>
        {quantity === 0 ? (
          <button
            type="button"
            className="product-card__add-btn"
            aria-label={`Add to Cart ${name}`}
            onClick={addQuantity}
            ref={addToCartRef}
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/images/icon-add-to-cart.svg`}
              alt=""
            />
            <span>Add to Cart</span>
          </button>
        ) : (
          <div className="product-card__quantity">
            <button
              type="button"
              className="product-card__quantity-btn"
              aria-label={`Decrease quantity of ${name}`}
              onClick={decreaseQuantity}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="10"
                height="2"
                fill="none"
                viewBox="0 0 10 2"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M0 .375h10v1.25H0V.375Z"
                />
              </svg>
            </button>
            <span className="product-card__quantity-value">{quantity}</span>
            <button
              type="button"
              className="product-card__quantity-btn"
              aria-label={`Increase quantity of ${name}`}
              onClick={addQuantity}
              ref={incrementRef}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="10"
                height="10"
                fill="none"
                viewBox="0 0 10 10"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M10 4.375H5.625V0h-1.25v4.375H0v1.25h4.375V10h1.25V5.625H10v-1.25Z"
                />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div className="product-card__info">
        <p className="product-card__category">{category}</p>
        <h2 className="product-card__name">{name}</h2>
        <p className="product-card__price">
          ${typeof price === "number" ? price.toFixed(2) : price}
        </p>
      </div>
    </li>
  );
}

function Cart({
  cartItems,
  totalQty,
  orderTotal,
  onRemoveFromCart,
  onConfirmOrder,
}) {
  const headingRef = useRef(null);
  const removeButtonsRef = useRef({});

  function handleRemove(name, index) {
    const nextName = cartItems[index + 1]?.name ?? cartItems[index - 1]?.name;

    flushSync(() => {
      onRemoveFromCart(name);
    });

    const nextButton = removeButtonsRef.current[nextName];
    if (nextButton) {
      nextButton.focus();
    } else {
      headingRef.current.focus();
    }
  }

  return (
    <aside
      className="cart"
      aria-labelledby="cart-heading"
    >
      <h2
        id="cart-heading"
        className="cart__title"
        ref={headingRef}
        tabIndex={-1}
      >
        {`Your Cart (${totalQty})`}
      </h2>

      {totalQty > 0 ? (
        <>
          <ul
            className="cart__list"
            role="list"
          >
            {cartItems.map(({ name, quantity, price, totalPrice }, index) => {
              return (
                <li
                  className="cart__item"
                  key={name}
                >
                  <div className="cart__item-info">
                    <h3 className="cart__item-name">{name}</h3>
                    <p className="cart__item-pricing">
                      <span className="cart__item-qty">{quantity}x</span>
                      <span className="cart__item-unit-price">{`@ $${price.toFixed(2)}`}</span>
                      <strong className="cart__item-total-price">{`$${totalPrice.toFixed(2)}`}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    className="cart__remove-btn"
                    onClick={() => handleRemove(name, index)}
                    ref={(button) => {
                      removeButtonsRef.current[name] = button;
                      return () => {
                        delete removeButtonsRef.current[name];
                      };
                    }}
                    aria-label={`Remove ${name} from cart`}
                  >
                    <svg
                      className="cart__remove-icon"
                      xmlns="http://www.w3.org/2000/svg"
                      width="10"
                      height="10"
                      fill="none"
                      viewBox="0 0 10 10"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M8.375 9.375 5 6 1.625 9.375l-1-1L4 5 .625 1.625l1-1L5 4 8.375.625l1 1L6 5l3.375 3.375-1 1Z"
                      />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>

          <dl className="cart__summary">
            <dt className="cart__summary-label">Order Total</dt>
            <dd className="cart__summary-total">
              <strong>{`$${orderTotal.toFixed(2)}`}</strong>
            </dd>
          </dl>

          <p className="cart__notice">
            <svg
              className="cart__notice-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="21"
              height="20"
              fill="none"
              viewBox="0 0 21 20"
              aria-hidden="true"
            >
              <path
                fill="#1EA575"
                d="M8 18.75H6.125V17.5H8V9.729L5.803 8.41l.644-1.072 2.196 1.318a1.256 1.256 0 0 1 .607 1.072V17.5A1.25 1.25 0 0 1 8 18.75Z"
              />
              <path
                fill="#1EA575"
                d="M14.25 18.75h-1.875a1.25 1.25 0 0 1-1.25-1.25v-6.875h3.75a2.498 2.498 0 0 0 2.488-2.747 2.594 2.594 0 0 0-2.622-2.253h-.99l-.11-.487C13.283 3.56 11.769 2.5 9.875 2.5a3.762 3.762 0 0 0-3.4 2.179l-.194.417-.54-.072A1.876 1.876 0 0 0 5.5 5a2.5 2.5 0 1 0 0 5v1.25a3.75 3.75 0 0 1 0-7.5h.05a5.019 5.019 0 0 1 4.325-2.5c2.3 0 4.182 1.236 4.845 3.125h.02a3.852 3.852 0 0 1 3.868 3.384 3.75 3.75 0 0 1-3.733 4.116h-2.5V17.5h1.875v1.25Z"
              />
            </svg>
            <span>
              This is a{" "}
              <strong className="cart__notice-highlight">carbon-neutral</strong>{" "}
              delivery
            </span>
          </p>

          <button
            type="button"
            className="cart__confirm-btn primary-btn"
            onClick={onConfirmOrder}
          >
            Confirm Order
          </button>
        </>
      ) : (
        <div className="cart__empty">
          <img
            className="cart__empty-icon"
            src={`${import.meta.env.BASE_URL}assets/images/illustration-empty-cart.svg`}
            alt=""
          />
          <p className="cart__empty-text">Your added items will appear here</p>
        </div>
      )}
    </aside>
  );
}

function ConfirmOrder({
  cartItems,
  orderTotal,
  onStartNewOrder,
  onCloseDialog,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
  }, []);

  return (
    <dialog
      className="order-confirm"
      ref={dialogRef}
      aria-labelledby="order-confirmed-title"
      aria-describedby="order-confirmed-desc"
      onClose={onCloseDialog}
    >
      <div className="order-confirm__header">
        <img
          className="order-confirm__icon"
          src={`${import.meta.env.BASE_URL}assets/images/icon-order-confirmed.svg`}
          alt=""
        />
        <div className="order-confirm__heading">
          <h2
            id="order-confirmed-title"
            className="order-confirm__title"
          >
            Order Confirmed
          </h2>
          <p
            id="order-confirmed-desc"
            className="order-confirm__desc"
          >
            We hope you enjoy your food!
          </p>
        </div>
      </div>

      <div className="order-confirm__summary">
        <ul
          className="order-confirm__list"
          role="list"
        >
          {cartItems.map(({ name, quantity, price, totalPrice, thumbnail }) => {
            return (
              <li
                className="order-confirm__item"
                key={name}
              >
                <img
                  className="order-confirm__item-thumbnail"
                  src={thumbnail}
                  alt=""
                />
                <div className="order-confirm__item-info">
                  <h3 className="order-confirm__item-name">{name}</h3>
                  <p className="order-confirm__item-pricing">
                    <span className="order-confirm__item-qty">{quantity}x</span>
                    <span className="order-confirm__item-unit-price">{`@ $${price.toFixed(2)}`}</span>
                  </p>
                </div>
                <strong className="order-confirm__item-total-price">{`$${totalPrice.toFixed(2)}`}</strong>
              </li>
            );
          })}
        </ul>

        <p className="order-confirm__total">
          <span className="order-confirm__total-label">Order Total</span>
          <strong className="order-confirm__total-value">{`$${orderTotal.toFixed(2)}`}</strong>
        </p>
      </div>

      <button
        type="button"
        className="order-confirm__new-order-btn primary-btn"
        onClick={onStartNewOrder}
      >
        Start New Order
      </button>
    </dialog>
  );
}

function App() {
  const [cart, setCart] = useState({});
  const [isOpenConfirmOrder, setIsOpenConfirmOrder] = useState(false);
  const mainHeadingRef = useRef(null);

  const cartItems = Object.entries(cart).map(([name, quantity]) => {
    const product = products.find((p) => p.name === name);
    const price = Number(product?.price ?? 0);

    return {
      name,
      quantity,
      price,
      totalPrice: quantity * price,
      thumbnail: product?.image.thumbnail,
    };
  });
  const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const orderTotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);

  function handleAddToCart(itemName) {
    setCart({ ...cart, [itemName]: (cart[itemName] || 0) + 1 });
  }

  function handleRemoveFromCart(itemName) {
    setCart((prevCart) => {
      const nextCart = { ...prevCart };
      delete nextCart[itemName];
      return nextCart;
    });
  }

  function handleDecreaseQuantity(itemName) {
    setCart((prev) => {
      const existing = prev[itemName];
      if (!existing) return prev;

      if (existing <= 1) {
        const next = { ...prev };
        delete next[itemName];
        return next;
      }

      return {
        ...prev,
        [itemName]: existing - 1,
      };
    });
  }

  function handleConfirmOrder() {
    setIsOpenConfirmOrder(true);
  }

  function handleStartNewOrder() {
    flushSync(() => {
      setIsOpenConfirmOrder(false);
      setCart({});
    });
    mainHeadingRef.current.focus();
  }

  function handleCloseDialog() {
    setIsOpenConfirmOrder(false);
  }

  return (
    <>
      <main className="page">
        <h1
          className="page__title"
          ref={mainHeadingRef}
          tabIndex={-1}
        >
          Desserts
        </h1>
        <ul
          className="product-list"
          role="list"
        >
          {products.map((item) => {
            return (
              <ProductCard
                key={item.name}
                {...item}
                quantity={cart[item.name] || 0}
                onAddToCart={handleAddToCart}
                onDecreaseQuantity={handleDecreaseQuantity}
              />
            );
          })}
        </ul>
        <Cart
          cartItems={cartItems}
          totalQty={totalQty}
          orderTotal={orderTotal}
          onRemoveFromCart={handleRemoveFromCart}
          onConfirmOrder={handleConfirmOrder}
        />
      </main>

      <footer className="attribution">
        Challenge by{" "}
        <a href="https://www.frontendmentor.io?ref=challenge">
          Frontend Mentor
        </a>
        . Coded by <a href="https://www.frontendmentor.io/profile/jonghwascript">jonghwascript</a>.
      </footer>

      {isOpenConfirmOrder && (
        <ConfirmOrder
          cartItems={cartItems}
          orderTotal={orderTotal}
          onStartNewOrder={handleStartNewOrder}
          onCloseDialog={handleCloseDialog}
        />
      )}
    </>
  );
}

export default App;
