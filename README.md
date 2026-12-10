# StayHub — Rental Marketplace

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20StayHub-ff6b35?style=for-the-badge)](https://stayhub-nxf5.onrender.com)

StayHub is a full-stack rental marketplace for discovering, listing, and reviewing stays. It is built with Node.js, Express, MongoDB, and EJS, and includes authentication, email verification, password recovery, Cloudinary image uploads, listing search and filters, reviews, and ownership-based permissions.

## Live Demo

https://stayhub-nxf5.onrender.com

> The first request may take a few seconds if the Render service is waking from inactivity.

## Features

- Browse rental listings with category, location, keyword, and price-range filters
- Create, edit, and delete listings as the listing owner
- Upload and manage multiple listing images with Cloudinary
- Sign up and log in with Passport and passport-local-mongoose
- Verify accounts by email
- Reset forgotten passwords securely
- Add and delete reviews
- Flash notifications and server-side error pages
- Responsive EJS views with Bootstrap and custom CSS

## Tech Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- EJS and EJS-Mate
- Passport.js
- Cloudinary and Multer
- Nodemailer
- Bootstrap, JavaScript, and CSS

## Project Structure

```text
controllers/   Application request handlers
models/        Mongoose models
routes/        Express route definitions
views/         EJS templates
public/        Static CSS and JavaScript assets
utils/         Shared helpers
init/          Database initialization utilities
middleware.js  Authentication and validation middleware
app.js         Application entry point
cloudConfig.js Cloudinary configuration
schema.js      Request validation schemas
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB locally or MongoDB Atlas
- A Cloudinary account
- A Gmail account or SMTP-compatible email provider

## Installation

1. Clone the repository:

```bash
git clone https://github.com/amansaini3103/stayhub-rental-marketplace.git
cd stayhub-rental-marketplace
```

2. Install dependencies:

```bash
npm install
```

3. Create a local environment file:

```bash
cp .env.example .env
```

4. Update `.env` with your MongoDB, session, email, application URL, and Cloudinary credentials.

## Environment Variables

| Variable | Description |
|---|---|
| `MONGO_URL` | MongoDB connection string |
| `SESSION_SECRET` | Secret used to sign session cookies |
| `PORT` | Server port; defaults to `8080` |
| `NODE_ENV` | Set to `production` for production deployments |
| `EMAIL_USER` | Gmail address used to send emails |
| `EMAIL_PASS` | Gmail app password used by Nodemailer |
| `APP_URL` | Public base URL used in verification and reset links |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |

Never commit `.env` or real credentials to Git.

## Running Locally

Start the application:

```bash
node app.js
```

Open:

```text
http://localhost:8080
```

## Core Routes

| Route | Purpose |
|---|---|
| `/listings` | Browse and filter listings |
| `/listings/new` | Create a listing |
| `/listings/:id` | View a listing |
| `/listings/:id/edit` | Edit a listing |
| `/signup` | Create an account |
| `/login` | Log in |
| `/logout` | Log out |
| `/forgot-password` | Request a password reset |
| `/reset-password/:token` | Set a new password |
| `/verify-email/:token` | Verify an email address |

## Deployment

The application is hosted on Render:

https://stayhub-nxf5.onrender.com

Set the variables from `.env.example` in the hosting provider. Set `NODE_ENV=production`, `APP_URL` to the deployed URL, and `PORT` if required by the platform. MongoDB and Cloudinary must also allow connections from the deployed service.

## Contributing

Contributions are welcome. Fork the repository, create a feature branch, commit your changes, and open a pull request.

## Author

Aman Saini

- GitHub: [@amansaini3103](https://github.com/amansaini3103)
