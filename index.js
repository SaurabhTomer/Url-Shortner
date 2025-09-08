const express = require('express');

const { handleGenerateNewShortURL} = require('./controllers/url');
const {connectToMongoDB } = require('./connection/connection')

const UrlRoute = require('./routes/url')
const app = express();
const PORT = 8000;

connectToMongoDB('mongodb://localhost:27017/short-url')
.then( () => console.log("mongoDb connected"))

app.use(express.json())

app.use('/url' , UrlRoute);

app.listen(8000 , () => console.log('server started at port 8000'));