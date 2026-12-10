const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

function createApp(dataFile = process.env.DATA_FILE ||
    path.join(__dirname, '../data/games.json')) {
    const app = express();

    app.use(cors());
    app.use(express.json());

    function readGames() {
        if (!fs.existsSync(dataFile)) return [];
        return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    }

    function saveGames(games) {
        fs.mkdirSync(path.dirname(dataFile), { recursive: true });
        fs.writeFileSync(dataFile, JSON.stringify(games, null, 2));
    }

    function validateGame(game) {
        if (!game || typeof game !== 'object') {
            return 'Invalid game data';
        }

        for (const field of ['title', 'genre', 'platform']) {
            if (typeof game[field] !== 'string' ||
                !game[field].trim()) {
                return `${field} is required`;
            }
        }

        if (game.rating != null &&
            (typeof game.rating !== 'number' ||
             !Number.isFinite(game.rating) ||
             game.rating < 0 || game.rating > 10)) {
            return 'Rating must be between 0 and 10';
        }

        if (game.status !== undefined &&
            !['planned', 'playing', 'completed'].includes(game.status)) {
            return 'Invalid game status';
        }

        return null;
    }

    function makeGame(body, id) {
        return {
            id,
            title: body.title.trim(),
            genre: body.genre.trim(),
            platform: body.platform.trim(),
            rating: body.rating ?? null,
            status: body.status ?? 'planned'
        };
    }

    app.get('/health', (req, res) => {
        res.json({ status: 'ok', service: 'GameVault' });
    });

    app.get('/api/games', (req, res) => {
        let games = readGames();

        if (typeof req.query.q === 'string') {
            const q = req.query.q.toLowerCase();
            games = games.filter(game =>
                game.title.toLowerCase().includes(q) ||
                game.genre.toLowerCase().includes(q) ||
                game.platform.toLowerCase().includes(q)
            );
        }

        res.json(games);
    });

    app.get('/api/games/:id', (req, res) => {
        const game = readGames().find(g => g.id === req.params.id);

        if (!game) {
            return res.status(404).json({ error: 'Game not found' });
        }

        res.json(game);
    });

    app.post('/api/games', (req, res) => {
        const error = validateGame(req.body);
        if (error) return res.status(400).json({ error });

        const games = readGames();
        const game = makeGame(req.body, randomUUID());

        games.push(game);
        saveGames(games);

        res.status(201).json(game);
    });

    app.put('/api/games/:id', (req, res) => {
        const games = readGames();
        const index = games.findIndex(g => g.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Game not found' });
        }

        const error = validateGame(req.body);
        if (error) return res.status(400).json({ error });

        games[index] = makeGame(req.body, req.params.id);
        saveGames(games);

        res.json(games[index]);
    });

    app.delete('/api/games/:id', (req, res) => {
        const games = readGames();
        const index = games.findIndex(g => g.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Game not found' });
        }

        games.splice(index, 1);
        saveGames(games);

        res.status(204).end();
    });

    return app;
}

module.exports = createApp;
