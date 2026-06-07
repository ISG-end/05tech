import { useState } from 'react';

export default function Login({ onLogin, onRegister, nav }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLogin = mode === 'login';

  const switchMode = nextMode => {
    setMode(nextMode);
    setError('');
    setMessage('');
  };

  const submitAuth = async event => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    const form = event.target;
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      if (isLogin) {
        await onLogin({ email, password });
        nav('home');
        return;
      }

      const name = form.name.value.trim();
      const passwordRepeat = form.passwordRepeat.value;

      if (password !== passwordRepeat) {
        setError('Пароли не совпадают');
        return;
      }

      await onRegister({ name, email, password });
      form.reset();
      setMode('login');
      setMessage('Регистрация выполнена. Теперь можно войти по email и паролю.');
    } catch (authError) {
      setError(authError.message || 'Не удалось выполнить действие');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth" onSubmit={submitAuth}>
      <div className="auth-tabs">
        <button type="button" className={isLogin ? 'active' : ''} onClick={() => switchMode('login')}>Вход</button>
        <button type="button" className={!isLogin ? 'active' : ''} onClick={() => switchMode('register')}>Регистрация</button>
      </div>

      <h1>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</h1>
      <p className="auth-hint">
        {isLogin
          ? 'Введите email и пароль, указанные при регистрации.'
          : 'Создайте аккаунт, чтобы данные покупателя сохранялись в базе данных.'}
      </p>

      {!isLogin && <input name="name" required minLength="2" placeholder="Имя" />}
      <input name="email" required type="email" placeholder="Email" />
      <input name="password" required minLength="6" type="password" placeholder="Пароль" />
      {!isLogin && <input name="passwordRepeat" required minLength="6" type="password" placeholder="Повторите пароль" />}

      {error && <div className="auth-error">{error}</div>}
      {message && <div className="auth-success">{message}</div>}

      <button disabled={isSubmitting}>{isSubmitting ? 'Проверка...' : isLogin ? 'Войти' : 'Зарегистрироваться'}</button>
    </form>
  );
}
