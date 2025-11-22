const express = require('express');
const router = express.Router();
const db = require('../config/db');


// 중복되는 장바구니 개수 조회 함수
function updateCartCount(req, callback) {
    const userId = req.session.user.user_id;

    const countSql = `
        SELECT COUNT(*) AS count
        FROM carts
        WHERE user_id = ?
    `;

    db.query(countSql, [userId], (err, result) => {
        if (err) return callback(err);

        req.session.cartCount = result[0].count;
        callback(null);
    });
}


// 장바구니 페이지
router.get('/', (req, res) => {
    if (!req.session.user) {
        req.session.returnTo = '/cart';
        return res.redirect('/login');
    }

    const userId = req.session.user.user_id;

    const sql = `
        SELECT c.cart_id, c.quantity, 
               p.product_name, p.price, 
               p.discount_rate,
               FLOOR(p.price - (p.price * p.discount_rate / 100)) AS discount_price,
               b.brand_name,
               po.option_name, 
               pi.image_url
        FROM carts c
        JOIN product_options po ON c.option_id = po.option_id
        JOIN products p ON po.product_id = p.product_id
        JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_main = 1
        LEFT JOIN brands b ON p.brand_id = b.brand_id
        WHERE c.user_id = ?;
    `;

    db.query(sql, [userId], (err, items) => {
        if (err) throw err;

        let totalProductPrice = 0;   // 정가 총합
        let totalDiscount = 0;       // 할인 총합
        let totalFinalPrice = 0;     // 실제 결제 금액

        items.forEach(item => {
            const original = item.price * item.quantity;
            const discounted = item.discount_price * item.quantity;

            totalProductPrice += original;
            totalFinalPrice += discounted;
            totalDiscount += (original - discounted);
        });

        res.render('mycart', {
            user: req.session.user,
            items,
            totalProductPrice,
            totalDiscount,
            totalFinalPrice
        });
    });
});


// 장바구니 추가
router.get('/add', (req, res) => {
    const optionId = req.query.option_id;
    let returnUrl = req.query.returnUrl || req.get('referer') || '/';

    if (!returnUrl.startsWith('/')) returnUrl = '/';

    // 로그인 체크
    if (!req.session.user) {
        req.session.returnTo = `/cart/add?option_id=${optionId}&returnUrl=${encodeURIComponent(returnUrl)}`;
        return res.redirect('/login');
    }

    const userId = req.session.user.user_id;

    // option_id 유효성 체크 필수
    if (!optionId || isNaN(optionId)) {
        console.log("❌ 잘못된 option_id:", optionId, req.query);
        return res.status(400).send("유효하지 않은 옵션입니다.");
    }

    const sql = `
        INSERT INTO carts (user_id, option_id, quantity)
        VALUES (?, ?, 1)
        ON DUPLICATE KEY UPDATE quantity = quantity + 1
    `;

    db.query(sql, [userId, optionId], (err) => {
        if (err) throw err;

        updateCartCount(req, (err2) => {
            if (err2) throw err2;
            return res.redirect(returnUrl);
        });
    });
});



// 장바구니 버튼 클릭 시
router.get('/go', (req, res) => {
    if (!req.session.user) {
        req.session.returnTo = '/cart';
        return res.redirect('/login');
    }
    res.redirect('/cart');
});


// 개별 삭제
router.post("/delete", (req, res) => {
    if (!req.session.user) return res.redirect("/login");

    const { cart_id } = req.body;
    const userId = req.session.user.user_id;

    const query = "DELETE FROM carts WHERE cart_id = ? AND user_id = ?";

    db.query(query, [cart_id, userId], (err) => {
        if (err) throw err;

        updateCartCount(req, (err2) => {
            if (err2) throw err2;
            res.redirect('/cart');
        });
    });

});

// 선택 삭제

router.post("/delete-selected", (req, res) => {
    if (!req.session.user) return res.redirect("/login");

    const ids = JSON.parse(req.body.ids);
    const userId = req.session.user.user_id;

    const query = "DELETE FROM carts WHERE user_id = ? AND cart_id IN (?)";

    db.query(query, [userId, ids], (err) => {
        if (err) throw err;

        updateCartCount(req, (err2) => {
            if (err2) throw err2;
            res.redirect('/cart');
        });
    });

});


module.exports = router;
