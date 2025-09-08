const shortid = require('shortid');
const Url = require('../models/url');  // use capital U for models

exports.handleGenerateNewShortURL = async (req, res) => {
    const body = req.body;
    if (!body.url) {
        return res.status(400).json({ error: "url is required" });
    }

    const shortID = shortid();

    await Url.create({
        shortId: shortID,
        redirectUrl: body.url,
        visitHistory: [],
    });

    return res.json({ id: shortID });
};

exports.handleGetAnalytics = async (req,res) => {
    const shortId = req.params.shortId;
    const result = await Url.findOne({ shortId });

    return res.json( { totalclicks : result.visitHistory.length ,
         analytics:result.visitHistory})
}

