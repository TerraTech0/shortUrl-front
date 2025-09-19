import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * URL Shortener API endpoints
 */

// In-memory storage for demo purposes
// In production, this would be replaced with a proper database
const urlDatabase = new Map<string, any>();
const analyticsDatabase = new Map<string, any>();

// Generate short code
function generateShortCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Validate URL
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Create short URL
app.post('/api/urls', (req, res) => {
  try {
    const { originalUrl, customAlias, expiresAt, isActive = true } = req.body;
    
    if (!originalUrl || !isValidUrl(originalUrl)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid URL provided'
      });
    }

    const shortCode = customAlias || generateShortCode();
    const id = Date.now().toString();
    const shortUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;
    
    const urlData = {
      id,
      originalUrl,
      shortCode,
      shortUrl,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      clickCount: 0,
      isActive
    };

    urlDatabase.set(id, urlData);
    urlDatabase.set(shortCode, urlData); // Also store by short code for quick lookup
    
    // Initialize analytics
    analyticsDatabase.set(id, {
      totalClicks: 0,
      clicksByDate: [],
      clicksByCountry: [],
      clicksByReferrer: [],
      lastClickedAt: null
    });

    res.json({
      success: true,
      data: urlData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get all URLs
app.get('/api/urls', (req, res) => {
  try {
    const urls = Array.from(urlDatabase.values())
      .filter(url => url.id && !url.shortCode) // Only return main entries, not short code lookups
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    res.json(urls);
  } catch (error) {
    res.status(500).json([]);
  }
});

// Get URL by ID
app.get('/api/urls/:id', (req, res) => {
  try {
    const { id } = req.params;
    const urlData = urlDatabase.get(id);
    
    if (!urlData) {
      return res.status(404).json(null);
    }
    
    res.json(urlData);
  } catch (error) {
    res.status(500).json(null);
  }
});

// Get URL analytics
app.get('/api/urls/:id/analytics', (req, res) => {
  try {
    const { id } = req.params;
    const analytics = analyticsDatabase.get(id);
    
    if (!analytics) {
      return res.status(404).json(null);
    }
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json(null);
  }
});

// Update URL
app.put('/api/urls/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const urlData = urlDatabase.get(id);
    if (!urlData) {
      return res.status(404).json({
        success: false,
        error: 'URL not found'
      });
    }
    
    const updatedData = { ...urlData, ...updates };
    urlDatabase.set(id, updatedData);
    urlDatabase.set(updatedData.shortCode, updatedData);
    
    res.json({
      success: true,
      data: updatedData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Delete URL
app.delete('/api/urls/:id', (req, res) => {
  try {
    const { id } = req.params;
    const urlData = urlDatabase.get(id);
    
    if (!urlData) {
      return res.status(404).json({
        success: false,
        error: 'URL not found'
      });
    }
    
    urlDatabase.delete(id);
    urlDatabase.delete(urlData.shortCode);
    analyticsDatabase.delete(id);
    
    res.json({
      success: true
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Redirect short URL
app.get('/:shortCode', (req, res) => {
  try {
    const { shortCode } = req.params;
    const urlData = urlDatabase.get(shortCode);
    
    if (!urlData || !urlData.isActive) {
      return res.status(404).send('URL not found or inactive');
    }
    
    // Check if URL has expired
    if (urlData.expiresAt && new Date() > new Date(urlData.expiresAt)) {
      return res.status(410).send('URL has expired');
    }
    
    // Update click count and analytics
    urlData.clickCount++;
    urlDatabase.set(urlData.id, urlData);
    urlDatabase.set(shortCode, urlData);
    
    const analytics = analyticsDatabase.get(urlData.id);
    if (analytics) {
      analytics.totalClicks++;
      analytics.lastClickedAt = new Date().toISOString();
      
      // Update clicks by date
      const today = new Date().toISOString().split('T')[0];
      const existingDate = analytics.clicksByDate.find(item => item.date === today);
      if (existingDate) {
        existingDate.clicks++;
      } else {
        analytics.clicksByDate.push({ date: today, clicks: 1 });
      }
      
      // Update clicks by country (simplified - in production, use IP geolocation)
      const country = req.headers['cf-ipcountry'] || 'Unknown';
      const existingCountry = analytics.clicksByCountry.find(item => item.country === country);
      if (existingCountry) {
        existingCountry.clicks++;
      } else {
        analytics.clicksByCountry.push({ country, clicks: 1 });
      }
      
      // Update clicks by referrer
      const referrer = req.headers.referer || 'Direct';
      const existingReferrer = analytics.clicksByReferrer.find(item => item.referrer === referrer);
      if (existingReferrer) {
        existingReferrer.clicks++;
      } else {
        analytics.clicksByReferrer.push({ referrer, clicks: 1 });
      }
      
      analyticsDatabase.set(urlData.id, analytics);
    }
    
    res.redirect(urlData.originalUrl);
  } catch (error) {
    res.status(500).send('Internal server error');
  }
});

// Generate QR code
app.get('/api/urls/qr', (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }
    
    // In production, use a QR code generation library
    // For demo purposes, return a placeholder
    res.json(`data:image/svg+xml;base64,${Buffer.from(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="white"/>
        <text x="100" y="100" text-anchor="middle" font-family="Arial" font-size="12">QR Code for ${url}</text>
      </svg>
    `).toString('base64')}`);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
