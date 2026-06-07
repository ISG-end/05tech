const API_PREFIX = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Ошибка API: ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getProducts: () => request('/products'),
  getProduct: id => request(`/products/${id}`),
  addProduct: product => request('/products', { method: 'POST', body: JSON.stringify(product) }),
  deleteProduct: id => request(`/products/${id}`, { method: 'DELETE' }),

  getSlides: () => request('/slides'),
  addSlide: slide => request('/slides', { method: 'POST', body: JSON.stringify(slide) }),
  deleteSlide: id => request(`/slides/${id}`, { method: 'DELETE' }),

  getReviews: () => request('/reviews'),
  addReview: review => request('/reviews', { method: 'POST', body: JSON.stringify(review) }),

  registerUser: user => request('/auth/register', { method: 'POST', body: JSON.stringify(user) }),
  loginUser: credentials => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  createOrder: order => request('/orders', { method: 'POST', body: JSON.stringify(order) })
};
