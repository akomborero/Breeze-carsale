import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgres://user:pass@localhost:5432/fake';
process.env.JWT_SECRET = 'test-secret-for-contract-tests-only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.PUBLIC_BASE_URL = 'https://api.example.test';
process.env.IMAGE_URL_MODE = 'absolute';

const { setQueryImplementation } = await import('../config/db.js');
const { buildImageUrl, extractImageId, assertValidImage, parseImageDataUrl } = await import('../config/images.js');
const { signToken, verifyToken } = await import('../config/auth.js');
const app = (await import('../app.js')).default;

const state = {
  users: [],
  cars: [],
  images: [],
  nextCarId: 1,
  nextImageId: 1,
};

state.users.push({
  id: '11111111-1111-1111-1111-111111111111',
  email: 'admin@test.local',
  password_hash: await bcrypt.hash('password123', 4),
  name: 'Admin',
  role: 'admin',
});

function result(rows = []) {
  return { rows, rowCount: rows.length };
}

function nestedImages(carId) {
  return state.images
    .filter((image) => image.car_id === carId)
    .sort((a, b) => a.id - b.id)
    .map(({ id, image_url, is_primary }) => ({ id, image_url, is_primary }));
}

function publicCar(car) {
  return {
    id: car.id,
    make: car.make,
    model: car.model,
    year: car.year,
    price: Number(car.price),
    mileage: car.mileage,
    description: car.description,
    status: car.status,
    created_at: car.created_at,
    car_images: nestedImages(car.id),
  };
}

function fakeQuery(rawSql, params = []) {
  const sql = rawSql.replace(/\s+/g, ' ').trim();

  if (sql === 'SELECT 1') return Promise.resolve(result([{ '?column?': 1 }]));

  if (sql.startsWith('SELECT id, email, name, role, password_hash FROM users WHERE email')) {
    return Promise.resolve(result(state.users.filter((u) => u.email === params[0])));
  }

  if (sql.startsWith('SELECT id FROM users WHERE email')) {
    return Promise.resolve(result(state.users.filter((u) => u.email === params[0]).map((u) => ({ id: u.id }))));
  }

  if (sql.startsWith('INSERT INTO users')) {
    const user = {
      id: `22222222-2222-2222-2222-${String(state.users.length + 1).padStart(12, '0')}`,
      email: params[0],
      password_hash: params[1],
      name: params[2],
      role: 'admin',
    };
    state.users.push(user);
    return Promise.resolve(result([{ id: user.id, email: user.email, name: user.name, role: user.role }]));
  }

  if (sql.includes('FROM cars c LEFT JOIN car_images ci')) {
    let cars = [...state.cars];
    if (sql.includes('WHERE c.id = $1')) cars = cars.filter((c) => c.id === Number(params[0]));
    if (sql.includes('ORDER BY c.created_at DESC')) cars = [...cars].reverse();
    return Promise.resolve(result(cars.map(publicCar)));
  }

  if (sql.startsWith('INSERT INTO cars')) {
    const car = {
      id: state.nextCarId++,
      make: params[0],
      model: params[1],
      year: params[2],
      price: params[3],
      mileage: params[4],
      description: params[5],
      status: params[6],
      created_at: new Date().toISOString(),
    };
    state.cars.push(car);
    return Promise.resolve(result([publicCar(car)]));
  }

  if (sql.startsWith('UPDATE cars SET make')) {
    const car = state.cars.find((c) => c.id === Number(params[7]));
    if (!car) return Promise.resolve(result());
    Object.assign(car, {
      make: params[0], model: params[1], year: params[2], price: params[3],
      mileage: params[4], description: params[5], status: params[6],
    });
    return Promise.resolve(result([publicCar(car)]));
  }

  if (sql.startsWith('UPDATE cars SET status')) {
    const car = state.cars.find((c) => c.id === Number(params[1]));
    if (!car) return Promise.resolve(result());
    car.status = params[0];
    return Promise.resolve(result([publicCar(car)]));
  }

  if (sql.startsWith('DELETE FROM cars WHERE id')) {
    const id = Number(params[0]);
    state.cars = state.cars.filter((c) => c.id !== id);
    state.images = state.images.filter((i) => i.car_id !== id);
    return Promise.resolve(result());
  }

  if (sql.startsWith('INSERT INTO car_images')) {
    const image = {
      id: state.nextImageId++,
      car_id: null,
      image_url: '',
      is_primary: false,
      image_data: params[0],
      image_mime_type: params[1],
      image_size_bytes: params[2],
      image_sha256: params[3],
      created_at: new Date().toISOString(),
    };
    state.images.push(image);
    return Promise.resolve(result([{ id: image.id }]));
  }

  if (sql.startsWith('UPDATE car_images SET image_url')) {
    const image = state.images.find((i) => i.id === Number(params[1]));
    if (image) image.image_url = params[0];
    return Promise.resolve(result());
  }

  if (sql.startsWith('UPDATE car_images SET car_id')) {
    const image = state.images.find((i) => i.id === Number(params[2]) && i.car_id === null);
    if (!image) return Promise.resolve(result());
    image.car_id = Number(params[0]);
    image.is_primary = params[1];
    return Promise.resolve(result([{ id: image.id, image_url: image.image_url, is_primary: image.is_primary }]));
  }

  if (sql.startsWith('SELECT image_data, image_mime_type, image_sha256 FROM car_images')) {
    const image = state.images.find((i) => i.id === Number(params[0]));
    return Promise.resolve(result(image ? [{
      image_data: image.image_data,
      image_mime_type: image.image_mime_type,
      image_sha256: image.image_sha256,
    }] : []));
  }

  if (sql.startsWith('DELETE FROM car_images WHERE id')) {
    state.images = state.images.filter((i) => i.id !== Number(params[0]));
    return Promise.resolve(result());
  }

  throw new Error(`Unexpected SQL in mock: ${sql}`);
}

setQueryImplementation(fakeQuery);

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : Buffer.from(await response.arrayBuffer());
  return { status: response.status, body, headers: response.headers };
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

test('helpers: image URLs and IDs', () => {
  assert.equal(buildImageUrl(7), 'https://api.example.test/api/cars/images/7');
  assert.equal(extractImageId('https://api.example.test/api/cars/images/7'), 7);
  assert.equal(extractImageId('7'), 7);
  assert.equal(extractImageId('not-an-image'), null);
  assert.equal(assertValidImage({ mimetype: 'text/plain', size: 10 }), 'Only JPEG, PNG, WebP and GIF images are allowed');
  assert.equal(assertValidImage({ mimetype: 'image/png', size: 10 }), null);

  const parsed = parseImageDataUrl('data:image/png;base64,aGVsbG8=');
  assert.deepEqual(parsed, { mimeType: 'image/png', buffer: Buffer.from('hello') });
  assert.equal(parseImageDataUrl('https://api.example.test/api/cars/images/7'), null);
  assert.equal(parseImageDataUrl('7'), null);
  assert.deepEqual(parseImageDataUrl('data:text/plain;base64,aGVsbG8='), {
    mimeType: 'text/plain', buffer: Buffer.from('hello'),
  });
});

test('helpers: JWT sign and verify', () => {
  const token = signToken({ id: 'abc', email: 'a@b.c', role: 'admin' });
  const payload = verifyToken(token);
  assert.equal(payload.sub, 'abc');
  assert.equal(payload.role, 'admin');
});

test('health endpoint', async () => {
  const response = await request('/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
});

test('auth: login keeps response shape and protects create-admin', async () => {
  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@test.local', password: 'password123' }),
  });

  assert.equal(login.status, 200);
  assert.equal(login.body.message, 'Login successful!');
  assert.equal(typeof login.body.token, 'string');
  assert.deepEqual(Object.keys(login.body.user).sort(), ['email', 'id', 'role']);

  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@test.local', password: 'wrong' }),
  });
  assert.equal(badLogin.status, 401);

  const noToken = await request('/api/auth/create-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'x@y.z', password: 'password123' }),
  });
  assert.equal(noToken.status, 401);
  assert.equal(noToken.body.error, 'Unauthorized. No token provided.');

  const userToken = jwt.sign(
    { sub: 'x', email: 'x@y.z', role: 'user', name: 'User' },
    process.env.JWT_SECRET,
    { expiresIn: '1h', issuer: 'breeze-carsale-backend' },
  );
  const forbidden = await request('/api/auth/create-admin', {
    method: 'POST',
    headers: authHeaders(userToken),
    body: JSON.stringify({ email: 'x@y.z', password: 'password123' }),
  });
  assert.equal(forbidden.status, 403);

  const created = await request('/api/auth/create-admin', {
    method: 'POST',
    headers: authHeaders(login.body.token),
    body: JSON.stringify({ email: 'new@test.local', password: 'password123', name: 'New Admin' }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.user.role, 'admin');
});

test('cars and images: full contract flow', async () => {
  const uploadResponse = await fetch(`${baseUrl}/api/cars/upload`, {
    method: 'POST',
    body: (() => {
      const form = new FormData();
      form.append('image', new Blob([Buffer.from('binary-image-data')], { type: 'image/png' }), 'car.png');
      return form;
    })(),
  });
  const upload = await uploadResponse.json();
  assert.equal(uploadResponse.status, 200);
  assert.match(upload.imageUrl, /^https:\/\/api\.example\.test\/api\/cars\/images\/\d+$/);
  assert.match(upload.path, /^cars\//);

  const imageId = extractImageId(upload.imageUrl);
  const image = await request(`/api/cars/images/${imageId}`);
  assert.equal(image.status, 200);
  assert.equal(image.body.toString(), 'binary-image-data');
  assert.equal(image.headers.get('content-type'), 'image/png');

  const created = await request('/api/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      make: 'Toyota', model: 'Hilux', year: 2022, price: 25000.5,
      mileage: 12000, description: 'Test car', images: [upload.imageUrl],
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(typeof created.body.car.price, 'number');
  assert.equal(created.body.car.images.length, 1);
  assert.equal(created.body.car.images[0].is_primary, true);
  const carId = created.body.car.id;

  const listed = await request('/api/cars');
  assert.equal(listed.status, 200);
  assert.equal(listed.body[0].car_images.length, 1);
  assert.equal(listed.body[0].car_images[0].image_url, upload.imageUrl);

  const single = await request(`/api/cars/${carId}`);
  assert.equal(single.status, 200);
  assert.equal(single.body.id, carId);

  const searched = await request('/api/cars/search?make=toy&maxPrice=30000&minYear=2020&status=available');
  assert.equal(searched.status, 200);
  assert.equal(searched.body.length, 1);

  const statusUpdated = await request(`/api/cars/${carId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'sold' }),
  });
  assert.equal(statusUpdated.status, 200);
  assert.equal(statusUpdated.body.car.status, 'sold');

  const updated = await request(`/api/cars/${carId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      make: 'Toyota', model: 'Fortuner', year: 2023, price: 31000,
      mileage: 9000, description: 'Updated', status: 'available',
    }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.car.model, 'Fortuner');

  const deleted = await request(`/api/cars/${carId}`, { method: 'DELETE' });
  assert.equal(deleted.status, 200);

  const imageAfterDelete = await request(`/api/cars/images/${imageId}`);
  assert.equal(imageAfterDelete.status, 404);

  const missing = await request(`/api/cars/${carId}`);
  assert.equal(missing.status, 404);
});

test('createCar persists frontend-style data URLs as BYTEA and serves them', async () => {
  // Minimal valid 1x1 PNG submitted exactly as the admin frontend does.
  const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const expectedBytes = Buffer.from(pngBase64, 'base64');

  const created = await request('/api/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      make: 'Toyota', model: 'DataUrlTest', year: 2024, price: 1,
      mileage: 0, description: 'data url test',
      images: [`data:image/png;base64,${pngBase64}`],
    }),
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.car.images.length, 1);
  assert.equal(created.body.car.images[0].is_primary, true);
  const carId = created.body.car.id;
  const imageId = created.body.car.images[0].id;
  const imageUrl = created.body.car.images[0].image_url;
  assert.match(imageUrl, /^https:\/\/api\.example\.test\/api\/cars\/images\/\d+$/);

  // The bytes are really stored and retrievable from the image endpoint.
  const image = await request(`/api/cars/images/${imageId}`);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.deepEqual(image.body, expectedBytes);

  // Both GET endpoints expose the image through car_images.
  const listed = await request('/api/cars');
  const listedCar = listed.body.find((c) => c.id === carId);
  assert.equal(listedCar.car_images.length, 1);
  assert.equal(listedCar.car_images[0].image_url, imageUrl);

  const single = await request(`/api/cars/${carId}`);
  assert.equal(single.body.car_images.length, 1);
  assert.equal(single.body.car_images[0].id, imageId);
  assert.equal(single.body.car_images[0].image_url, imageUrl);

  await request(`/api/cars/${carId}`, { method: 'DELETE' });
  assert.equal((await request(`/api/cars/images/${imageId}`)).status, 404);
});

test('createCar handles multiple data URLs with the first marked primary', async () => {
  const a = Buffer.from('first-image-bytes');
  const b = Buffer.from('second-image-bytes');

  const created = await request('/api/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      make: 'Toyota', model: 'MultiImageTest', year: 2024, price: 1, mileage: 0,
      images: [
        `data:image/png;base64,${a.toString('base64')}`,
        `data:image/jpeg;base64,${b.toString('base64')}`,
      ],
    }),
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.car.images.length, 2);
  assert.deepEqual(created.body.car.images.map((i) => i.is_primary), [true, false]);

  const carId = created.body.car.id;
  const [first, second] = created.body.car.images;
  assert.deepEqual((await request(`/api/cars/images/${first.id}`)).body, a);
  assert.deepEqual((await request(`/api/cars/images/${second.id}`)).body, b);

  const single = await request(`/api/cars/${carId}`);
  assert.equal(single.body.car_images.length, 2);
  assert.deepEqual(single.body.car_images.map((i) => i.is_primary), [true, false]);

  await request(`/api/cars/${carId}`, { method: 'DELETE' });
});

test('createCar rejects invalid data URL images with a meaningful error', async () => {
  const created = await request('/api/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      make: 'Toyota', model: 'BadImageTest', year: 2024, price: 1, mileage: 0,
      images: ['data:text/plain;base64,aGVsbG8='],
    }),
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.car.images.length, 0);
  assert.match(created.body.imageError, /Only JPEG, PNG, WebP and GIF images are allowed/);

  await request(`/api/cars/${created.body.car.id}`, { method: 'DELETE' });
});
