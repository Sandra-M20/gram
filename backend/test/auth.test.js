const request = require('supertest');
const app = require('../debug-server');
const User = require('../models/User');

describe('Authentication System', () => {
  beforeAll(async () => {
    await User.deleteMany({});
    await User.create({
      name: 'Test Officer',
      phone: '9000000002',
      password: 'Officer@123',
      role: 'officer'
    });
  });

  test('Successful login returns token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000002', password: 'Officer@123' });
    
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.role).toBe('officer');
  });

  test('Invalid credentials return 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000002', password: 'wrong' });
    
    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('error');
  });

  test('Protected route requires auth', async () => {
    const res = await request(app)
      .get('/api/officer-dashboard');
    
    expect(res.statusCode).toEqual(401);
  });
});
