# Структура базы данных 05TECH

## categories
- id
- name

## products
- id
- category_id
- title
- brand
- price
- old
- branch
- img
- stock
- rating
- desc
- specs

## slides
- id
- title
- text
- button
- target
- img

## users
- id
- name
- email
- password_hash
- bonus_points
- created_at

## reviews
- id
- name
- text
- stars
- date

## orders
- id
- user_id
- customer_name
- phone
- email
- delivery_method
- payment_method
- address
- total
- points_used
- points_earned
- payable_total
- date

## order_items
- id
- order_id
- product_id
- title
- price
- quantity

Связи:

- `products.category_id` → `categories.id`;
- `orders.user_id` → `users.id`;
- `order_items.order_id` → `orders.id`;
- `order_items.product_id` → `products.id`.
