import { GitCompareArrows, LogOut, MapPin, Phone, ShoppingCart, User } from 'lucide-react';

export default function Header({ nav, cart, user, setUser, compareCount = 0 }) {
  return (
    <header>
      <div className="header-inner">
        <div className="brand-zone">
          <b className="logo" onClick={() => nav('home')}>05<span>TECH</span></b>
          <div className="top-info">
            <span><MapPin size={15} /> Махачкала</span>
            <span><Phone size={15} /> 8 (888) 888-88-88</span>
          </div>
        </div>
        <nav>
          <button onClick={() => nav('catalog')}>Каталог</button>
          <button onClick={() => nav('reviews')}>Отзывы</button>
          <button onClick={() => nav('compare')}><GitCompareArrows /> {compareCount}</button>
          <button onClick={() => nav('cart')}><ShoppingCart /> {cart.length}</button>
          <button onClick={() => nav(user ? 'home' : 'login')}><User /> {user ? `${user.name} • ${Number(user.bonusPoints || 0)} б` : 'Войти'}</button>
          {user && <button onClick={() => setUser(null)}><LogOut /></button>}
        </nav>
      </div>
    </header>
  );
}
