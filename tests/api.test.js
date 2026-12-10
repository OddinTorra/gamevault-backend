const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const createApp = require('../src/app');

function setup(t) {
    const dir = fs.mkdtempSync(
        path.join(os.tmpdir(), 'gamevault-')
    );

    t.after(() => {
        fs.rmSync(dir, { recursive: true, force: true });
    });

    return request(createApp(path.join(dir, 'games.json')));
}

const game = {
    title: 'The Witcher 3',
    genre: 'RPG',
    platform: 'PC',
    rating: 10,
    status: 'completed'
};

test('Health check', async (t) => {
    const api = setup(t);
    const res = await api.get('/health').expect(200);
    assert.equal(res.body.status, 'ok');
});

test('Get empty game collection', async (t) => {
    const api = setup(t);
    const res = await api.get('/api/games').expect(200);
    assert.deepEqual(res.body, []);
});

test('Create a game', async (t) => {
    const api = setup(t);
    const res = await api.post('/api/games')
        .send(game).expect(201);

    assert.equal(res.body.title, game.title);
    assert.ok(res.body.id);

    const list = await api.get('/api/games').expect(200);
    assert.equal(list.body.length, 1);
});

test('Get game by ID', async (t) => {
    const api = setup(t);
    const created = await api.post('/api/games')
        .send(game).expect(201);

    const res = await api.get(
        '/api/games/' + created.body.id
    ).expect(200);

    assert.equal(res.body.title, game.title);
});

test('Search games', async (t) => {
    const api = setup(t);

    await api.post('/api/games').send(game).expect(201);
    await api.post('/api/games')
        .send({ ...game, title: 'Cyberpunk 2077' })
        .expect(201);

    const res = await api.get('/api/games?q=witcher')
        .expect(200);

    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].title, game.title);
});

test('Update a game', async (t) => {
    const api = setup(t);
    const created = await api.post('/api/games')
        .send(game).expect(201);

    const res = await api.put(
        '/api/games/' + created.body.id
    ).send({ ...game, rating: 9 }).expect(200);

    assert.equal(res.body.rating, 9);
});

test('Delete a game', async (t) => {
    const api = setup(t);
    const created = await api.post('/api/games')
        .send(game).expect(201);

    await api.delete('/api/games/' + created.body.id)
        .expect(204);

    await api.get('/api/games/' + created.body.id)
        .expect(404);
});

test('Reject invalid game data', async (t) => {
    const api = setup(t);

    await api.post('/api/games').send({})
        .expect(400);

    await api.post('/api/games')
        .send({ ...game, rating: 15 })
        .expect(400);
});

test('Return 404 for missing game', async (t) => {
    const api = setup(t);
    await api.get('/api/games/unknown').expect(404);
});
