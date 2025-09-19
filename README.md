# ShortURL - URL Shortening Service

A modern, full-stack URL shortening application built with Angular 20 and Node.js/Express. Features include URL shortening, analytics, management dashboard, and real-time tracking.

## 🚀 Features

### Core Functionality
- **URL Shortening**: Create short, memorable links from long URLs
- **Custom Aliases**: Set custom short codes for your URLs
- **Expiration Dates**: Set automatic expiration for URLs
- **QR Code Generation**: Generate QR codes for easy sharing
- **Real-time Analytics**: Track clicks, referrers, and geographic data

### Management Features
- **URL Dashboard**: View and manage all your shortened URLs
- **Bulk Operations**: Select and manage multiple URLs at once
- **Search & Filter**: Find URLs quickly with search and sorting
- **Status Management**: Activate/deactivate URLs as needed
- **Analytics Dashboard**: Detailed insights into URL performance

### Analytics & Tracking
- **Click Tracking**: Monitor total clicks and daily activity
- **Geographic Data**: See where your clicks are coming from
- **Referrer Tracking**: Identify traffic sources
- **Time-based Analysis**: View performance over different time periods
- **Visual Charts**: Interactive charts for better data visualization

## 🛠️ Technology Stack

### Frontend
- **Angular 20**: Latest Angular with standalone components
- **TypeScript**: Type-safe development
- **Angular Signals**: Modern reactive state management
- **Angular SSR**: Server-side rendering for better performance
- **Responsive Design**: Mobile-first, modern UI

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **In-memory Storage**: Demo storage (easily replaceable with database)
- **RESTful API**: Clean, well-structured API endpoints

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── url-shortener/          # URL creation form
│   │   ├── url-management/         # URL dashboard
│   │   └── url-analytics/          # Analytics dashboard
│   ├── services/
│   │   └── url-shortener.service.ts # API service
│   ├── app.routes.ts               # Routing configuration
│   ├── app.config.ts               # App configuration
│   └── app.ts                      # Main app component
├── server.ts                       # Express server with API
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd short-url
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200`

### Production Build

```bash
# Build the application
npm run build

# Start the production server
npm run serve:ssr:shortUrl
```

## 📡 API Endpoints

### URL Management
- `POST /api/urls` - Create a new short URL
- `GET /api/urls` - Get all URLs
- `GET /api/urls/:id` - Get specific URL
- `PUT /api/urls/:id` - Update URL
- `DELETE /api/urls/:id` - Delete URL

### Analytics
- `GET /api/urls/:id/analytics` - Get URL analytics
- `GET /api/urls/qr` - Generate QR code

### URL Redirection
- `GET /:shortCode` - Redirect to original URL

## 🎨 UI Components

### URL Shortener (`/shorten`)
- Clean, intuitive form for creating short URLs
- Advanced options for custom aliases and expiration
- Real-time validation and feedback
- Success state with copy-to-clipboard functionality

### URL Management (`/manage`)
- Comprehensive dashboard for all URLs
- Search and filter capabilities
- Bulk selection and operations
- Status management (active/inactive)
- Click count tracking

### Analytics (`/analytics/:id`)
- Detailed performance metrics
- Interactive charts and visualizations
- Geographic and referrer data
- Time-based analysis
- Export capabilities

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 4000)
- `NODE_ENV`: Environment (development/production)

### Customization
- **Styling**: Modify CSS custom properties in `app.css`
- **API Base URL**: Update `API_BASE_URL` in `url-shortener.service.ts`
- **Database**: Replace in-memory storage with your preferred database

## 🚀 Deployment

### Docker (Recommended)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 4000
CMD ["npm", "run", "serve:ssr:shortUrl"]
```

### Cloud Platforms
- **Vercel**: Deploy with zero configuration
- **Netlify**: Easy deployment with build hooks
- **AWS/GCP/Azure**: Use container services

## 🔒 Security Features

- **URL Validation**: Comprehensive URL format validation
- **Rate Limiting**: Prevent abuse (implement in production)
- **CORS Protection**: Configured for production use
- **Input Sanitization**: XSS protection
- **HTTPS Enforcement**: Secure connections

## 📊 Performance

- **Server-Side Rendering**: Faster initial page loads
- **Lazy Loading**: Components loaded on demand
- **Optimized Bundles**: Tree-shaking and minification
- **Caching**: HTTP caching headers
- **CDN Ready**: Static asset optimization

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run e2e tests
npm run e2e

# Run tests with coverage
npm run test:coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Angular team for the amazing framework
- Express.js for the robust backend
- Modern web standards for making this possible

## 📞 Support

For support, email support@shorturl.com or create an issue in the repository.

---

**Built with ❤️ using Angular 20 and Node.js**