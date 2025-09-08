const express = require('express');

const { handleGenerateNewShortURL , handleGetAnalytics} = require('./controllers/url');
const {connectToMongoDB } = require('./connection/connection')
const URL = require('./models/url')

const UrlRoute = require('./routes/url')
const app = express();
const PORT = 8000;

connectToMongoDB('mongodb://localhost:27017/short-url')
.then( () => console.log("mongoDb connected"))

app.use(express.json())
// Serve static frontend assets from the public directory
app.use(express.static('public'))

app.use('/url' , UrlRoute);

app.get('/:shortId' , async ( req , res ) => {
        const shortId = req.params.shortId;
        const entry = await URL.findOneAndUpdate({
            shortId
        } , {$push:{
            visitHistory:{
                timestamp : Date.now(),
            },
        },})
        res.redirect(entry.redirectUrl)
})

app.listen(8000 , () => console.log('server started at port 8000'));