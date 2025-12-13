const express = require('express');
const path = require('path');
const method = require('method-override');
const session = require('express-session');
const parser = require('body-parser');

const app = express();
const port = 3001;

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(parser.urlencoded({ extended: false }));
app.use('/shop-mall', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true
}));
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.cartCount = req.session.cartCount || 0;
    next();
});


const mainRoutes = require('./routes/main');
const loginRoutes = require('./routes/login');
const recommendRoutes = require('./routes/recommend');
const productRoutes = require('./routes/product');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/purchase');
const mypageRoutes = require('./routes/mypage');
const wishlistsRoutes = require('./routes/wishlist');
const productListRouter = require('./routes/products_list');
const searchRouter = require('./routes/search');


console.log("cartRoutes: ", cartRoutes);

app.use('/shop-mall', mainRoutes);
app.use('/shop-mall/login', loginRoutes);
app.use('/shop-mall/api/products', productListRouter);
app.use('/shop-mall/recommend', recommendRoutes);
app.use('/shop-mall/product', productRoutes);
app.use('/shop-mall/cart', cartRoutes);
app.use('/shop-mall/purchase', orderRoutes);
app.use('/shop-mall/mypage', mypageRoutes);
app.use('/shop-mall/wishlist', wishlistsRoutes);
app.use('/shop-mall/search', searchRouter);


app.listen(port, () => {
    console.log(`http://localhost:${port} 에서 작동 중`);
});


