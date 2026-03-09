import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import compression from 'compression';
import apiRouter from './api/v1/index.js';
// import './middlewares/error.middleware.js'
import './config/dbconnection.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(compression());
app.use(express.urlencoded({ extended: true }));

const corsOptions = {
    origin: ['http://localhost:5000'], // allow dev & prod
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};

app.use(cors(corsOptions));


app.use((req, res, next) => {
    req.setTimeout(10 * 60 * 1000); // 10 minutes
    res.setTimeout(10 * 60 * 1000); // 10 minutes
    next();
});

app.use((req, res, next) => {
    res.setTimeout(360000, () => {
        console.error("⏱️ Request timed out");
        res.status(504).json({ error: "Request timed out" });
    });
    next();
});


// Routes
app.use('/api/v1', apiRouter);


export default app;