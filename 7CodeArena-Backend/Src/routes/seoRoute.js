const express = require('express');
const seoRouter = express.Router();
const { SitemapStream, streamToPromise } = require('sitemap');
const Problem = require('../models/problemModel');
const Course = require('../models/courseModel');
const User = require('../models/userModel');
const redisClient = require('../config/redis');

seoRouter.get('/sitemap.xml', async (req, res) => {
    const CACHE_KEY = "sitemap_xml_cache";

    try {
        // 1. Check Redis Cache
        const cachedSitemap = await redisClient.get(CACHE_KEY);
        if (cachedSitemap) {
            res.header('Content-Type', 'application/xml');
            return res.send(cachedSitemap);
        }

        // 2. Initialize Sitemap Stream
        const smStream = new SitemapStream({ hostname: 'https://7codearena.com' });

        // 3. Add Static Pages
        const staticPages = [
            { url: '/', priority: 1.0, changefreq: 'daily' },
            { url: '/7problems', priority: 0.9, changefreq: 'daily' },
            { url: '/explore7', priority: 0.8, changefreq: 'weekly' },
            { url: '/7course', priority: 0.8, changefreq: 'weekly' },
            { url: '/7contest', priority: 0.7, changefreq: 'daily' },
            { url: '/7resume', priority: 0.7, changefreq: 'monthly' },
            { url: '/certify', priority: 0.6, changefreq: 'monthly' },
            { url: '/game', priority: 0.8, changefreq: 'always' }
        ];
        staticPages.forEach(page => smStream.write(page));

        // 4. Fetch Dynamic Data
        const [problems, courses, users] = await Promise.all([
            Problem.find({}, '_id updatedAt').lean(),
            Course.find({}, '_id updatedAt').lean(),
            User.find({ role: 'user' }, 'username updatedAt').limit(1000).lean()
        ]);

        // 5. Write Dynamic Data to Stream
        problems.forEach(p => {
            smStream.write({
                url: `/problem/${p._id}`,
                lastmod: p.updatedAt,
                priority: 0.9
            });
        });

        courses.forEach(c => {
            smStream.write({
                url: `/7course/${c._id}`,
                lastmod: c.updatedAt,
                priority: 0.8
            });
        });

        users.forEach(u => {
            smStream.write({
                url: `/user/${u.username}`,
                lastmod: u.updatedAt,
                priority: 0.4
            });
        });

        // 6. Close the stream and convert to string
        smStream.end();
        const sitemapBuffer = await streamToPromise(smStream);
        const xmlString = sitemapBuffer.toString();

        // 7. Store in Redis for 24 hours
        await redisClient.setEx(CACHE_KEY, 86400, xmlString);

        // 8. Send Response
        res.header('Content-Type', 'application/xml');
        res.send(xmlString);

    } catch (error) {
        console.error("Sitemap error:", error);
        res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><error>Internal Server Error</error>');
    }
});

module.exports = seoRouter;