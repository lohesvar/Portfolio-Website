# Lohesvar's Personal Portfolio

A modern, cinematic, and minimalistic personal portfolio website built with Flask, MySQL, HTML, CSS, and JavaScript.

## Features
- **Design**: Premium dark theme, glassmorphism, smooth scrolling, and custom animations.
- **Backend**: Python/Flask handles routing and API endpoints.
- **Database**: MySQL integration to store contact form submissions.
- **Responsive**: Fully optimized for desktop and mobile devices.
- **Search visibility**: Canonical and social metadata, structured data, a sitemap, crawler-specific robots rules, an identity page, and an optional `llms.txt` index.

## Setup Instructions

### 1. Prerequisites
- Python 3.8+
- MySQL Server installed and running locally

### 2. Database Setup
1. Open your MySQL command line or a tool like MySQL Workbench.
2. Run the `schema.sql` file or copy its contents and execute them to create the database and table:
   ```bash
   mysql -u root -p < schema.sql
   ```

### 3. Environment Variables
1. Open the `.env` file in the root directory.
2. Update the credentials to match your local MySQL setup:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=portfolio_db
   SECRET_KEY=generate_a_random_secret_key_here
   ```
   Configure `SECRET_KEY` and the database credentials in the Vercel project environment as well. The app will not start on Vercel without `SECRET_KEY`; it no longer uses a fixed fallback secret.

### 4. Install Dependencies
Create a virtual environment (optional but recommended) and install the required Python packages:

```bash
# Create virtual environment (Windows)
python -m venv venv
.\venv\Scripts\activate

# Install requirements
pip install -r requirements.txt
```

### 5. Run the Application
Start the Flask development server:

```bash
python app.py
```

Open your browser and navigate to `http://127.0.0.1:5000` to view the site!

### Build the resume page

The `/resume` page is generated from `assets/build_resume.js`. After editing the resume source, regenerate the HTML preview and downloadable DOCX:

```bash
npm run build:resume
```

### Google Search Console

1. Add the URL-prefix property `https://lohesvar.vercel.app` in Google Search Console.
2. Choose HTML-tag verification and add the verification meta tag Google provides inside the `<head>` of `templates/base.html`. Keep the verification value private.
3. Complete verification in Search Console, then submit `https://lohesvar.vercel.app/sitemap.xml`.
4. Use URL Inspection for the homepage, `/about-lohesvar`, `/resume`, and `/assets/Projects/gallery-page/index.html`; request indexing where appropriate.

### Bing Webmaster Tools

1. Add `https://lohesvar.vercel.app` to Bing Webmaster Tools. You can import the verified site from Google Search Console or use Bing's HTML meta-tag verification.
2. If using the HTML tag, add the value Bing provides to the `<head>` of `templates/base.html`; do not commit a verification token to a public example or share it.
3. Submit `https://lohesvar.vercel.app/sitemap.xml` and inspect the homepage and `/about-lohesvar` with URL Inspection.

### AI search crawlers and `llms.txt`

`/robots.txt` allows the requested search and user-triggered fetch crawlers while keeping `/contact` disallowed. `GPTBot` and `ClaudeBot` are explicitly disallowed as separate training crawlers. Robots rules are crawler requests, not firewall controls or a guarantee of compliance; check Vercel hosting controls separately after deployment.

`/llms.txt` is a small, optional index of the profile and project pages for tools that choose to support the proposed convention. It does not guarantee AI discovery, inclusion, or ranking.

Verification, crawling, and indexing are controlled by the respective platforms and are not guaranteed by publishing the sitemap or `llms.txt`.

## Troubleshooting
- **Database Connection Error**: Ensure your MySQL server is running and the credentials in `.env` are correct.
- **ModuleNotFoundError**: Make sure you activated your virtual environment and ran `pip install -r requirements.txt`.
- **Port 5000 in use**: You can change the port in `app.py` at the very bottom `app.run(debug=True, port=5001)`.
