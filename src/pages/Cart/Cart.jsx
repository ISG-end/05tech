import { Coins, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function Cart({ cart, setCart, onCreateOrder, user }) {
  const [isDone, setIsDone] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [pointsToUse, setPointsToUse] = useState(0);
  const total = cart.reduce((sum, product) => sum + product.price, 0);
  const availablePoints = Number(user?.bonusPoints || 0);
  const maxPoints = Math.min(availablePoints, total);
  const usedPoints = Math.min(Number(pointsToUse || 0), maxPoints);
  const payableTotal = Math.max(total - usedPoints, 0);
  const expectedPoints = Math.floor(payableTotal * 0.01);
  const fallbackFor = product => `https://tse1.mm.bing.net/th?q=${encodeURIComponent(product.title + ' product photo')}&w=900&h=700&c=7&rs=1&p=0&o=5&pid=1.7`;

  useEffect(() => {
    if (pointsToUse > maxPoints) setPointsToUse(maxPoints);
  }, [maxPoints, pointsToUse]);

  const groupedCart = useMemo(() => {
    const map = new Map();
    cart.forEach(product => {
      const existing = map.get(product.id);
      if (existing) existing.quantity += 1;
      else map.set(product.id, { ...product, quantity: 1 });
    });
    return [...map.values()];
  }, [cart]);

  const submitOrder = async event => {
    event.preventDefault();
    const form = event.target;
    const finalPaymentMethod = payableTotal === 0 ? 'bonus' : paymentMethod;

    const result = await onCreateOrder({
      customerName: form.customerName.value,
      phone: form.phone.value,
      email: form.email.value,
      deliveryMethod: form.deliveryMethod.value,
      paymentMethod: finalPaymentMethod,
      address: form.address.value,
      total,
      pointsToUse: usedPoints,
      items: groupedCart.map(product => ({ id: product.id, title: product.title, price: product.price, quantity: product.quantity }))
    });

    setOrderResult(result);
    setIsDone(true);
    form.reset();
    setPaymentMethod('');
    setPointsToUse(0);
  };

  return (
    <>
      <h1>Оформление заказа</h1>
      {isDone && (
        <div className="ok">
          Заказ оформлен! Списано {Number(orderResult?.pointsUsed || 0).toLocaleString()} баллов, начислено {Number(orderResult?.pointsEarned || 0).toLocaleString()} баллов.
        </div>
      )}

      <div className="checkout">
        <div>
          {cart.map((product, index) => (
            <div className="cart" key={`${product.id}-${index}`}>
              <img src={product.img} alt={product.title} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackFor(product); }} />
              <span>{product.title}</span>
              <b>{product.price.toLocaleString()} ₽</b>
              <button onClick={() => setCart(items => items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 /></button>
            </div>
          ))}

          <div className="bonus-card">
            <h2><Coins /> Бонусные баллы</h2>
            {user ? (
              <>
                <p>Доступно: <b>{availablePoints.toLocaleString()} баллов</b>. 1 балл = 1 ₽.</p>
                <label>
                  Списать баллы
                  <input
                    type="number"
                    min="0"
                    max={maxPoints}
                    value={pointsToUse}
                    onChange={event => setPointsToUse(Math.max(0, Number(event.target.value || 0)))}
                    placeholder="Сколько баллов списать"
                  />
                </label>
                <div className="bonus-actions">
                  <button type="button" className="secondary" onClick={() => setPointsToUse(maxPoints)}>Списать максимум</button>
                  <button type="button" className="secondary" onClick={() => setPointsToUse(0)}>Не списывать</button>
                </div>
                <small>После покупки будет начислено 1% от суммы к оплате: примерно {expectedPoints.toLocaleString()} баллов.</small>
              </>
            ) : (
              <p>Войдите или зарегистрируйтесь, чтобы копить и списывать бонусы.</p>
            )}
          </div>

          <div className="order-summary">
            <p><span>Товары:</span><b>{total.toLocaleString()} ₽</b></p>
            <p><span>Скидка баллами:</span><b>-{usedPoints.toLocaleString()} ₽</b></p>
            <h2>К оплате: {payableTotal.toLocaleString()} ₽</h2>
          </div>
        </div>

        <form onSubmit={submitOrder}>
          <input name="customerName" required defaultValue={user?.name || ''} placeholder="ФИО" />
          <input name="phone" required type="tel" pattern="[0-9+() -]{7,}" placeholder="Телефон" />
          <input name="email" required type="email" defaultValue={user?.email || ''} placeholder="Email" />
          <select name="deliveryMethod" required>
            <option value="">Способ получения</option>
            <option>Доставка курьером</option>
            <option>Самовывоз</option>
          </select>

          {payableTotal > 0 ? (
            <select required value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="">Способ оплаты</option>
              <option value="card">Банковская карта</option>
              <option value="cash">При получении</option>
            </select>
          ) : (
            <div className="ok">Заказ полностью оплачивается бонусными баллами.</div>
          )}

          {paymentMethod === 'card' && payableTotal > 0 && (
            <>
              <input required placeholder="Номер карты" maxLength="19" />
              <input required placeholder="MM/YY" maxLength="5" />
              <input required placeholder="CVV" maxLength="3" />
            </>
          )}

          <textarea name="address" required minLength="10" placeholder="Адрес доставки или комментарий" />
          <button disabled={!cart.length}>Оформить</button>
        </form>
      </div>
    </>
  );
}
