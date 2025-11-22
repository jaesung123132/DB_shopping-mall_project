const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { resolveInclude } = require('ejs');

router.get('/', (req, res) => {
    res.render('login');
});

// 이메일 중복확인
router.get('/EmailCheck', (req, res) => {
    const email = req.query.email || null;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'invalid_email' });
    }

    const sql = "SELECT 1 FROM users WHERE email = ? LIMIT 1";
    db.query(sql, [email], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'db_error' });
        }
        return res.json({ exists: results.length > 0 });
    });

});

/// 로그인
router.post('/', (req, res) => {
    const { email, password } = req.body;
    const query = `
        SELECT *
        FROM users
        WHERE email = ?
        AND password = ?`;

    db.query(query, [email, password], (err, results) => {
        if (err) throw err;

        if (results.length === 0) {
            return res.render('login', { error: 'Invalid email or password' });
        }

        const user = results[0];
        req.session.user = user;

        const cartQuery = `
        SELECT COUNT(*) AS count
        FROM carts
        WHERE user_id = ?`;

        db.query(cartQuery, [user.user_id], (err2, cartResult) => {
            if (err2) throw err2;

            req.session.cartCount = cartResult[0].count;

            const redirectTo = req.session.returnTo || '/';
            delete req.session.returnTo;

            return res.redirect(redirectTo);
        })
    });
});


// 회원가입 
router.post('/signup', (req, res) => {
    const { email, password, username, gender, birth_year, birth_month, birth_day, phone } = req.body;
    const birth = `${birth_year}-${birth_month.padStart(2, '0')}-${birth_day.padStart(2, '0')}`;

    console.log('gender: ', gender);

    const sql = `
    INSERT INTO users (email, name, password, gender, birth_date, phone, role, created_at, last_login, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 'user', NOW(), NULL, 1)`;

    db.query(sql, [email, username, password, gender, birth, phone], (err, results) => {
        if (err) throw err;

        res.redirect('/login');
    });
});


// 로그아웃
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});


module.exports = router;