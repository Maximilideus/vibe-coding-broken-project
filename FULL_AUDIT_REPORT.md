# ShopIt — Полный аудит: 20 багов в 13 файлах

## Методология
Проведено два прохода:
- **Проход 1** (предыдущий ответ): 15 багов — критические и серьёзные ошибки
- **Проход 2** (этот ответ): 5 дополнительных багов — архитектурные, React-паттерны, crash-сценарии

---

## ПОЛНЫЙ СПИСОК ВСЕХ 20 БАГОВ

---

### БАГ #1 — CORS: неправильный порт (5174 вместо 5173)
**Файл:** `server/index.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Vite запускается на `5173` по умолчанию, но сервер разрешал CORS только для `5174`.

```js
// ❌ Было:
origin: "http://localhost:5174"
// ✅ Стало:
origin: "http://localhost:5173"
```

**Последствие:** Все запросы блокировались браузером с `CORS policy` — приложение полностью неработоспособно.

---

### БАГ #2 — JWT Secret: разные строки в двух файлах
**Файлы:** `server/routes/auth.js` + `server/middleware/auth.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Токен подписывался `"secret-key"` (дефис), а проверялся `"secret_key"` (подчёркивание).

```js
// ❌ routes/auth.js:      "secret-key"
// ❌ middleware/auth.js:  "secret_key"
// ✅ Оба файла:           process.env.JWT_SECRET || "shopit_jwt_secret_key"
```

**Последствие:** Любой запрос к защищённым маршрутам (корзина, заказы) → `403 Invalid or expired token`.

---

### БАГ #3 — Опечатка: `user.pasword` вместо `user.password`
**Файл:** `server/routes/auth.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Опечатка в одну букву в поле сравнения пароля.

```js
// ❌ Было:
if (user.pasword !== password) {  // всегда undefined !== "anything" = true → 401
// ✅ Стало:
if (user.password !== password) {
```

**Последствие:** Логин **всегда** возвращал `401` — в систему невозможно войти.

---

### БАГ #4 — GET /api/products: метод POST вместо GET
**Файл:** `server/routes/products.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Маршрут каталога объявлен как `router.post("/")`, но фронтенд делает GET-запрос.

```js
// ❌ Было:   router.post("/", ...)
// ✅ Стало:  router.get("/", ...)
```

**Последствие:** `GET /api/products` → `404 Route not found`. Каталог никогда не загружался.

---

### БАГ #5 — `req.params.productId` — несуществующий параметр
**Файл:** `server/routes/products.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Маршрут объявлен как `/:id`, поэтому параметр называется `req.params.id`, а не `req.params.productId`.

```js
// ❌ Было:   findProductById(parseInt(req.params.productId))  // undefined → NaN
// ✅ Стало:  findProductById(parseInt(req.params.id))
```

**Последствие:** Каждый запрос `GET /api/products/:id` → `404 Product not found`. Страница товара нерабочая.

---

### БАГ #6 — `item.count` вместо `item.quantity` в корзине
**Файл:** `server/routes/cart.js` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** В модели данных корзины поле называется `quantity`, а не `count`.

```js
// ❌ Было:   product.price * item.count   // undefined → NaN
// ✅ Стало:  item.product.price * item.quantity
```

**Последствие:** Итоговая сумма корзины на сервере всегда `0`.

---

### БАГ #7 — `await` пропущен при создании заказа
**Файл:** `server/routes/orders.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** `saveToDatabase()` возвращает Promise, но `await` не был написан.

```js
// ❌ Было:   const order = saveToDatabase();     // Promise {}
// ✅ Стало:  const order = await saveToDatabase(); // реальный объект заказа
```

**Последствие:** Ответ содержал `{ order: {} }`. Корзина очищалась до завершения создания заказа (race condition).

---

### БАГ #8 — Цена "89.99" как строка вместо числа
**Файл:** `server/db.js` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** У товара "Running Shoes" цена была в кавычках — строка вместо числа.

```js
// ❌ Было:   price: "89.99"  // строка!
// ✅ Стало:  price: 89.99    // число
```

**Последствие:** `"89.99" * 2 = 179.98` (JS coercion), но `"89.99" + 2 = "89.992"` — расчёты ненадёжны, `toFixed` на смешанных типах даёт неожиданные результаты.

---

### БАГ #9 — Нет Vite proxy, абсолютный baseURL в axios
**Файлы:** `client/vite.config.js` + `client/src/api/index.js` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Axios обращался напрямую к `http://localhost:3001` — всё зависело от корректного CORS. Proxy не был настроен.

```js
// ❌ Было:   baseURL: "http://localhost:3001/api"
// ✅ Стало:  baseURL: "/api"  (+ proxy в vite.config.js)
```

**vite.config.js добавлено:**
```js
proxy: { "/api": { target: "http://localhost:3001", changeOrigin: true } }
```

---

### БАГ #10 — localStorage: ключ "token" при чтении, "auth_token" при записи
**Файл:** `client/src/context/AuthContext.jsx` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** `login()` сохраняет токен под ключом `"auth_token"`, но `useEffect` при восстановлении сессии читал `"token"`.

```js
// ❌ Было:   localStorage.getItem("token")    // всегда null
// ✅ Стало:  localStorage.getItem("auth_token")
```

**Последствие:** После перезагрузки страницы пользователь всегда выходил из системы.

---

### БАГ #11 — Мутация state в CartContext вместо иммутабельного обновления
**Файл:** `client/src/context/CartContext.jsx` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** React использует сравнение по ссылке. Прямая мутация массива не создаёт новую ссылку → нет ре-рендера.

```js
// ❌ Было:
const updatedCart = cart;              // та же ссылка!
updatedCart[idx].quantity += quantity; // мутация оригинала
setCart(updatedCart);                  // React не видит изменений

// ✅ Стало:
setCart((prev) => prev.map((item, idx) =>
  idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
));
```

**Последствие:** UI корзины и счётчик в хедере не обновлялись при добавлении товаров.

---

### БАГ #12 — Опечатка в маршруте: `/prodcuts/:id` вместо `/product/:id`
**Файл:** `client/src/App.jsx` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** ProductCard создаёт ссылки `/product/${id}`, но маршрутизатор знал только `/prodcuts/:id`.

```jsx
// ❌ Было:   <Route path="/prodcuts/:id" ...
// ✅ Стало:  <Route path="/product/:id" ...
```

**Последствие:** Клик по любой карточке товара → 404.

---

### БАГ #13 — Инвертированная логика рендера в HomePage
**Файл:** `client/src/pages/HomePage.jsx` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Условие `products.length > 0` и ветки рендера перепутаны местами.

```jsx
// ❌ Было:   {products.length > 0 ? <EmptyState/> : <Grid/>}
// ✅ Стало:  {products.length === 0 ? <EmptyState/> : <Grid/>}
```

**Последствие:** Показывал "No products found" когда товары есть, и пустой grid когда их нет.

---

### БАГ #14 — `handleRemoveItem` в CartPage обращается к необъявленной переменной
**Файл:** `client/src/pages/CartPage.jsx` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Функция ссылается на `item.id`, но `item` нигде не объявлена в этом scope.

```js
// ❌ Было:
const handleRemoveItem = (id) => {
  cart.filter((i) => i.product.id !== item.id); // ReferenceError: item не определён
  // setCart() не вызывается — результат выброшен
};
```

**Последствие:** `ReferenceError` при вызове. Кнопка удаления не работала.

---

### БАГ #15 — `e.preventDefault()` отсутствует в LoginPage
**Файл:** `client/src/pages/LoginPage.jsx` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 1

**Причина:** Нативный submit формы перезагружает страницу, прерывая async-запрос.

```js
// ❌ Было:   const handleSubmit = async (e) => { setError(""); ...
// ✅ Стало:  const handleSubmit = async (e) => { e.preventDefault(); ...
```

**Последствие:** Нажатие "Login" → перезагрузка страницы → логин никогда не выполнялся.

---

### БАГ #16 — `navigate()` вызывается синхронно во время рендера (React violation)
**Файл:** `client/src/pages/CheckoutPage.jsx` | **Severity:** 🟠 Serious | **Статус:** ✅ Исправлен в Проходе 2

**Причина:** React запрещает обновление состояния навигации во время фазы рендера другого компонента.

```jsx
// ❌ Было:
if (!user) {
  navigate("/login"); // вызов во время рендера!
  return null;
}

// ✅ Стало:
if (!user) {
  return <Navigate to="/login" replace />; // декларативный редирект
}
```

**Последствие:** React Console Warning: `"Cannot update during an existing state transition"`. В React 18 Strict Mode может вызвать петлю перерендеров.

---

### БАГ #17 — АРХИТЕКТУРНЫЙ: Frontend корзина никогда не синхронизировалась с сервером
**Файлы:** `client/src/pages/CheckoutPage.jsx` + `server/routes/orders.js` + `client/src/api/index.js` | **Severity:** 🔴 Critical | **Статус:** ✅ Исправлен в Проходе 2

**Причина:** Это самый серьёзный архитектурный баг в проекте.

Весь цикл добавления в корзину — от `ProductCard` до `CartPage` — работает **только с локальным состоянием** (`CartContext`). Ни одна страница или компонент никогда не вызывали `POST /api/cart`. При оформлении заказа сервер читал **серверную** корзину — которая была всегда пустой.

```
Frontend:
  ProductCard.handleAddToCart() → CartContext.addItem() → React state ✅
  НО: API.post("/cart") никогда не вызывается ❌

Server (orders.js):
  POST /api/orders → getUserCart(req.user.id) → [] (пусто!) → "Cart is empty" ❌
```

**Исправление:** Переделана логика создания заказа — клиент передаёт содержимое корзины прямо в теле запроса `POST /api/orders`, сервер валидирует и создаёт заказ.

```js
// CheckoutPage:
const orderPayload = {
  items: cart.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
  })),
};
await createOrder(orderPayload);

// api/index.js:
export const createOrder = (data) => API.post("/orders", data); // добавлен параметр data

// server/routes/orders.js:
const { items } = req.body; // читаем из тела запроса, не из серверной памяти
```

**Последствие:** **Оформление заказа никогда не работало.** Всегда возвращало `400 Cart is empty`.

---

### БАГ #18 — Crash при `product.name` если продукт не найден в базе
**Файл:** `server/routes/orders.js` | **Severity:** 🟡 Moderate | **Статус:** ✅ Исправлен в Проходе 2

**Причина:** В `orders.js` при маппинге элементов не было проверки на `null` перед обращением к `product.name`.

```js
// ❌ Было:
const product = findProductById(item.productId);
return { name: product.name, ... }; // TypeError: Cannot read properties of null

// ✅ Стало:
const product = findProductById(Number(item.productId));
if (!product) {
  return res.status(400).json({ error: `Product ${item.productId} not found` });
}
```

**Последствие:** Если `productId` отправлен неверный → сервер падал с необработанным `TypeError`, не возвращая корректный ответ.

---

### БАГ #19 — useEffect в HomePage: нестабильная зависимость, stale closure
**Файл:** `client/src/pages/HomePage.jsx` | **Severity:** 🟡 Moderate | **Статус:** ✅ Исправлен в Проходе 2

**Причина:** `loadProducts` объявлена внутри компонента без `useCallback` — пересоздаётся каждый рендер. `useEffect([activeCategory])` не включает `loadProducts` как зависимость → stale closure + ESLint warning `react-hooks/exhaustive-deps`.

```js
// ❌ Было:
const loadProducts = async () => { ... }; // пересоздаётся каждый рендер
useEffect(() => { loadProducts(); }, [activeCategory]); // stale closure

// ✅ Стало:
const loadProducts = useCallback(async () => { ... }, [activeCategory, searchQuery]);
useEffect(() => { loadProducts(); }, [loadProducts]);
```

**Последствие:** Если менять `searchQuery` и `activeCategory` быстро — могла показываться устаревшая версия продуктов. Также: поиск не реагировал на изменение категории и наоборот.

---

### БАГ #20 — useEffect в ProductPage: нестабильная зависимость
**Файл:** `client/src/pages/ProductPage.jsx` | **Severity:** 🟡 Moderate | **Статус:** ✅ Исправлен в Проходе 2

**Причина:** Аналогично Багу #19 — `loadProduct` объявлена без `useCallback`.

```js
// ❌ Было:
const loadProduct = async () => { ... }; // новая функция каждый рендер
useEffect(() => { loadProduct(); }, [id]); // missing dep warning

// ✅ Стало:
const loadProduct = useCallback(async () => { ... }, [id]);
useEffect(() => { loadProduct(); }, [loadProduct]);
```

**Последствие:** ESLint warning, потенциальный stale closure при переходе между товарами.

---

## Сводная таблица всех 20 багов

| # | Файл | Тип бага | Severity | Проход |
|---|------|----------|----------|--------|
| 1 | server/index.js | CORS неправильный порт | 🔴 Critical | 1 |
| 2 | server/routes/auth.js + middleware/auth.js | JWT Secret не совпадают | 🔴 Critical | 1 |
| 3 | server/routes/auth.js | Опечатка `user.pasword` | 🔴 Critical | 1 |
| 4 | server/routes/products.js | POST вместо GET | 🔴 Critical | 1 |
| 5 | server/routes/products.js | `req.params.productId` несуществующий | 🔴 Critical | 1 |
| 6 | server/routes/cart.js | `item.count` вместо `item.quantity` | 🟠 Serious | 1 |
| 7 | server/routes/orders.js | Пропущен `await` | 🔴 Critical | 1 |
| 8 | server/db.js | Цена-строка вместо числа | 🟠 Serious | 1 |
| 9 | vite.config.js + api/index.js | Нет Vite proxy | 🟠 Serious | 1 |
| 10 | context/AuthContext.jsx | localStorage ключ-мисматч | 🟠 Serious | 1 |
| 11 | context/CartContext.jsx | Мутация state | 🟠 Serious | 1 |
| 12 | App.jsx | Опечатка в route `/prodcuts` | 🟠 Serious | 1 |
| 13 | pages/HomePage.jsx | Инвертированное условие рендера | 🟠 Serious | 1 |
| 14 | pages/CartPage.jsx | `item` не определён в scope | 🟠 Serious | 1 |
| 15 | pages/LoginPage.jsx | Нет `e.preventDefault()` | 🔴 Critical | 1 |
| 16 | pages/CheckoutPage.jsx | `navigate()` во время рендера | 🟠 Serious | 2 |
| 17 | CheckoutPage + orders.js + api | Корзина никогда не синхронизировалась | 🔴 Critical | 2 |
| 18 | server/routes/orders.js | Crash при null продукте | 🟡 Moderate | 2 |
| 19 | pages/HomePage.jsx | useEffect stale closure | 🟡 Moderate | 2 |
| 20 | pages/ProductPage.jsx | useEffect stale closure | 🟡 Moderate | 2 |

**Итого:** 20 багов
- 🔴 Critical: 8 (полностью блокируют функциональность)
- 🟠 Serious: 9 (серьёзно нарушают работу)
- 🟡 Moderate: 3 (предупреждения, потенциальные проблемы)
- ✅ Исправлено в Проходе 1: 15
- ✅ Исправлено в Проходе 2: 5

---

## Запуск проекта

```bash
# 1. Распакуйте архив
unzip final-fixed-project.zip
cd fixed-project

# 2. Установите все зависимости одной командой
npm run install-all

# 3. Запустите оба сервера одновременно
npm run dev
```

Откройте браузер:
- **Фронтенд:** http://localhost:5173
- **API Health:** http://localhost:3001/api/health

### Тест-сценарий (всё должно работать):
1. Открыть каталог → товары загружаются ✅
2. Фильтровать по категории → работает ✅
3. Кликнуть на товар → страница товара открывается ✅
4. Нажать "Add to Cart" → счётчик в хедере обновляется ✅
5. Открыть корзину → товары отображаются, сумма верная ✅
6. Перейти к регистрации → создать аккаунт ✅
7. Перезагрузить страницу → сессия сохранена ✅
8. Войти под существующим пользователем ✅
9. Оформить заказ → заказ создаётся, корзина очищается ✅

---

## Изменённые файлы (итог)

### Бэкенд (5 файлов):
- `server/index.js` — CORS порт
- `server/middleware/auth.js` — JWT secret
- `server/routes/auth.js` — JWT secret + опечатка пароля
- `server/routes/products.js` — метод GET + имя параметра
- `server/routes/cart.js` — имя поля quantity
- `server/routes/orders.js` — await + архитектура + null guard
- `server/db.js` — тип данных цены

### Фронтенд (8 файлов):
- `client/vite.config.js` — Vite proxy
- `client/src/api/index.js` — baseURL + createOrder payload
- `client/src/context/AuthContext.jsx` — localStorage ключ
- `client/src/context/CartContext.jsx` — иммутабельное обновление state
- `client/src/App.jsx` — опечатка в route
- `client/src/pages/HomePage.jsx` — условие рендера + useCallback
- `client/src/pages/ProductPage.jsx` — useCallback
- `client/src/pages/CartPage.jsx` — удалён сломанный handleRemoveItem
- `client/src/pages/LoginPage.jsx` — e.preventDefault()
- `client/src/pages/CheckoutPage.jsx` — Navigate компонент + отправка корзины
