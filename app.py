import os
import secrets
import mysql.connector
from flask import Flask, Response, render_template, request, jsonify, send_file, send_from_directory
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
secret_key = os.getenv('SECRET_KEY')
if not secret_key and (os.getenv('VERCEL') == '1' or os.getenv('VERCEL_ENV')):
    raise RuntimeError('Set SECRET_KEY in the deployment environment.')
app.secret_key = secret_key or secrets.token_urlsafe(32)

BASE_URL = 'https://lohesvar.vercel.app'
SOCIAL_IMAGE_URL = f'{BASE_URL}/static/images/hero/portfolio-social-preview.png'
PROFILE_IMAGE_URL = f'{BASE_URL}/static/assets/hero/character_800.png'

# Database Configuration
def get_db_connection():
    try:
        conn = mysql.connector.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD'),
            database=os.getenv('DB_NAME', 'portfolio_db')
        )
        return conn
    except mysql.connector.Error as err:
        print(f"Error connecting to MySQL Database: {err}")
        return None

PROJECTS = [
    {
        'title': 'PHOLLERY 3D Art Gallery',
        'description': 'An interactive 3D fine-art gallery built with HTML, CSS, and JavaScript, featuring scroll-driven exhibits, layout modes, and theme controls.',
        'detail_description': 'PHOLLERY is a browser-based gallery that presents eight curated artworks in a scroll-driven 3D environment. Visitors can switch between gallery layouts and themes, open artwork details, and curate their own images in the browser.',
        'features': [
            'Scroll through eight curated artworks in an interactive 3D gallery.',
            'Switch between tunnel, helix, and deck layouts and between noir and alabaster themes.',
            'Open artwork details and add locally stored custom pieces.'
        ],
        'thumbnail': '/assets/Projects/gallery-page/Images/abstract_canvas.jpg',
        'thumbnail_alt': 'Crimson abstract artwork featured in the PHOLLERY interactive art gallery',
        'category': 'Interactive Web Design',
        'technologies': ['HTML', 'CSS', 'JavaScript'],
        'profile_technologies': ['HTML', 'CSS', 'JavaScript'],
        'programming_languages': ['JavaScript'],
        'live_link': '/assets/Projects/gallery-page/index.html',
        'slug': 'phollery'
    },
    {
        'title': 'Eloa',
        'description': 'A Flask productivity and analytics app with authenticated task management and performance insights, backed by PostgreSQL on Supabase.',
        'detail_description': 'Eloa is a Flask productivity application for managing tasks and reviewing personal performance. It uses Flask-Login, SQLAlchemy, and PostgreSQL on Supabase, with REST endpoints for task updates and an analytics API for completion and streak metrics.',
        'features': [
            'Authenticate users and keep task and analytics data associated with their accounts.',
            'Create, update, and complete tasks through REST endpoints.',
            'Summarize task performance and streaks with an analytics API.'
        ],
        'thumbnail': None,
        'technologies': ['Python', 'Flask', 'PostgreSQL', 'Supabase'],
        'profile_technologies': ['Python', 'Flask', 'Flask-Login', 'SQLAlchemy', 'PostgreSQL', 'Supabase', 'Vercel'],
        'programming_languages': ['Python'],
        'live_link': 'https://eloa-theta.vercel.app/login?next=%2F',
        'repository_link': 'https://github.com/lohesvar/Eloa',
        'slug': 'eloa'
    },
    {
        'title': 'NoteFlow',
        'description': 'A Flask note-sharing platform with public and private notes, optional passwords, categories, and expiry controls, using PostgreSQL.',
        'detail_description': 'NoteFlow is a Flask note-sharing application backed by PostgreSQL. It supports public and private notes, optional note passwords, categories, and expiry options. The repository documents password hashing, parameterized queries, CSRF protection, and a relational schema.',
        'features': [
            'Create and share public or private notes, with optional password protection.',
            'Organize notes by category and choose expiry behavior, including burn-after-read.',
            'Use PostgreSQL relationships and constraints with parameterized database queries.'
        ],
        'thumbnail': '/assets/Projects/noteflow/thumbnail.svg',
        'category': 'Full-Stack Development',
        'technologies': ['Python', 'Flask', 'Supabase PostgreSQL', 'HTML', 'CSS', 'JavaScript', 'Vercel'],
        'profile_technologies': ['Python', 'Flask', 'PostgreSQL', 'Supabase', 'psycopg2', 'HTML', 'CSS', 'JavaScript', 'Vercel'],
        'programming_languages': ['Python', 'JavaScript'],
        'live_link': 'https://noteflow-eta-two.vercel.app/login',
        'repository_link': 'https://github.com/lohesvar/Noteflow',
        'link_label': 'Live Demo',
        'slug': 'noteflow'
    },
    {
        'title': 'Perspy',
        'description': 'A Flask and SQLite video-and-text sharing platform prototype with posts, likes, comments, subscriptions, and channel analytics.',
        'detail_description': 'Perspy is a social content-sharing prototype for long-form video, short-form video, and text posts. Its documented Flask and SQLite implementation includes a JSON API for posts and interactions, subscriptions, channel analytics, and validated, size-limited uploads.',
        'features': [
            'Represent long-form video, short-form video, and text content.',
            'Support post likes, comments, subscriptions, and channel analytics.',
            'Use a normalized SQLite schema and validated, size-limited uploads.'
        ],
        'thumbnail': None,
        'technologies': ['Python', 'Flask', 'SQLite', 'JavaScript'],
        'profile_technologies': ['Python', 'Flask', 'SQLite', 'JavaScript'],
        'programming_languages': ['Python', 'JavaScript'],
        'live_link': None,
        'repository_link': 'https://github.com/lohesvar/Perspy-Social-Media-Platform-',
        'slug': 'perspy'
    },
    {
        'title': 'CampusOS',
        'description': 'A client-side academic portal prototype with student, faculty, and management views for assignments, timetables, announcements, and a browser-based live-class module. Data is stored in localStorage; it has no backend.',
        'detail_description': 'CampusOS is a client-side academic portal prototype with separate student, faculty, and management views. Its browser-based features include assignment grading, timetable editing, announcements, and a live-class module with WebRTC and a canvas whiteboard. Application data is stored in localStorage; the project has no backend.',
        'features': [
            'Provide student, faculty, and management views in a browser-based portal.',
            'Manage assignments, timetables, and announcements in the prototype.',
            'Demonstrate a WebRTC live-class module and canvas whiteboard; persist data in localStorage without a backend.'
        ],
        'thumbnail': None,
        'category': 'Academic Portal Prototype',
        'technologies': ['HTML5', 'CSS3', 'JavaScript', 'WebRTC'],
        'profile_technologies': ['HTML5', 'CSS3', 'JavaScript', 'WebRTC', 'localStorage'],
        'programming_languages': ['JavaScript'],
        'live_link': 'https://campusos-tau.vercel.app/',
        'repository_link': 'https://github.com/lohesvar/CampusOS',
        'slug': 'campusos'
    },
    {
        'title': 'Gepy AI Chatbot',
        'description': 'A Python chatbot project using the Google Gemini API.',
        'detail_description': 'Gepy is a Python chatbot project using the Google Gemini API. The resume describes model selection, Google Search integration, session chat history, and image and text-file analysis. No public demo or repository link is currently listed here.',
        'features': [
            'Select between available Gemini models.',
            'Use Google Search integration and session-based chat history.',
            'Analyze image and text-file inputs.'
        ],
        'thumbnail': None,
        'technologies': ['Python', 'Google Gemini API'],
        'profile_technologies': ['Python', 'Google Gemini API'],
        'programming_languages': ['Python'],
        'live_link': None,
        'repository_link': None,
        'featured': False,
        'slug': 'gepy'
    }
]

def get_profile_structured_data(page_path, page_name):
    page_url = f'{BASE_URL}{page_path}'
    person_id = f'{BASE_URL}/about-lohesvar#person'
    college_id = f'{BASE_URL}/about-lohesvar#madura-college'
    graph = [
        {
            '@type': 'WebSite',
            '@id': f'{BASE_URL}/#website',
            'url': f'{BASE_URL}/',
            'name': 'Lohesvar R S | Portfolio',
            'description': 'Portfolio of Lohesvar R S, a B.Sc. Computer Science student at The Madura College in Madurai, Tamil Nadu.',
            'inLanguage': 'en-IN',
            'publisher': {'@id': person_id}
        },
        {
            '@type': 'ProfilePage',
            '@id': f'{page_url}#profile',
            'url': page_url,
            'name': page_name,
            'isPartOf': {'@id': f'{BASE_URL}/#website'},
            'mainEntity': {'@id': person_id}
        },
        {
            '@type': 'Person',
            '@id': person_id,
            'name': 'Lohesvar R S',
            'url': f'{BASE_URL}/about-lohesvar',
            'image': PROFILE_IMAGE_URL,
            'description': 'Lohesvar R S is a B.Sc. Computer Science student at The Madura College in Madurai, Tamil Nadu, expected to graduate in 2027. Career interests include software development and software engineering, particularly backend and application development and problem-solving. Self-assessed skills include Python (intermediate), Java (basic), and Data Structures and Algorithms (intermediate).',
            'affiliation': {'@id': college_id},
            'homeLocation': {
                '@type': 'Place',
                'address': {
                    '@type': 'PostalAddress',
                    'addressLocality': 'Madurai',
                    'addressRegion': 'Tamil Nadu',
                    'addressCountry': 'IN'
                }
            },
            'sameAs': [
                'https://www.linkedin.com/in/lohesvar-r-s-05414a266/',
                'https://github.com/lohesvar'
            ],
            'knowsAbout': [
                'Python', 'Java', 'Data Structures and Algorithms',
                'Software Development', 'Software Engineering',
                'Backend Development', 'Application Development', 'Problem-solving'
            ]
        },
        {
            '@type': 'CollegeOrUniversity',
            '@id': college_id,
            'name': 'The Madura College',
            'url': 'https://www.maduracollege.edu.in/',
            'address': {
                '@type': 'PostalAddress',
                'addressLocality': 'Madurai',
                'addressRegion': 'Tamil Nadu',
                'addressCountry': 'IN'
            }
        }
    ]

    for project in PROJECTS:
        repository = project.get('repository_link')
        if not repository:
            continue
        project_schema = {
            '@type': 'SoftwareSourceCode',
            '@id': f'{repository}#software',
            'name': project['title'],
            'description': project.get('detail_description', project['description']),
            'codeRepository': repository,
            'url': project.get('live_link') or repository,
            'author': {'@id': person_id}
        }
        languages = project.get('programming_languages')
        if languages:
            project_schema['programmingLanguage'] = languages
        graph.append(project_schema)

    if page_path == '/about-lohesvar':
        graph.append({
            '@type': 'BreadcrumbList',
            '@id': f'{page_url}#breadcrumb',
            'itemListElement': [
                {
                    '@type': 'ListItem',
                    'position': 1,
                    'name': 'Home',
                    'item': f'{BASE_URL}/'
                },
                {
                    '@type': 'ListItem',
                    'position': 2,
                    'name': 'About Lohesvar R S',
                    'item': page_url
                }
            ]
        })

    return {'@context': 'https://schema.org', '@graph': graph}

def send_from_directory_case_insensitive(base_dir, path):
    """Serve a file from base_dir with case-insensitive path matching for Linux servers like Vercel."""
    full_path = os.path.join(base_dir, path)
    if os.path.exists(full_path) and os.path.isfile(full_path):
        return send_file(full_path, max_age=get_asset_cache_age(full_path))
    
    parts = os.path.normpath(path).split(os.sep)
    current = base_dir
    for part in parts:
        if not os.path.exists(current) or not os.path.isdir(current):
            return "File not found", 404
        found = False
        part_lower = part.lower()
        for item in os.listdir(current):
            if item.lower() == part_lower:
                current = os.path.join(current, item)
                found = True
                break
        if not found:
            return "File not found", 404
            
    if os.path.exists(current) and os.path.isfile(current):
        return send_file(current, max_age=get_asset_cache_age(current))
    return "File not found", 404

def get_resume_page_path():
    return os.path.join(
        app.root_path, 'assets', 'Lohesvar_R_S_Resume.html'
    )

def get_asset_cache_age(path):
    extension = os.path.splitext(path)[1].lower()
    if extension in {'.avif', '.gif', '.jpeg', '.jpg', '.png', '.svg', '.webp'}:
        return 86400
    return 3600

@app.route('/')
def index():
    """Render the main portfolio page."""
    return render_template(
        'index.html',
        projects=[project for project in PROJECTS if project.get('featured', True)],
        structured_data=get_profile_structured_data(
            '/',
            'Lohesvar R S | Computer Science Student Portfolio'
        )
    )

@app.route('/about-lohesvar')
def about_lohesvar():
    """Render the public identity and project profile."""
    return render_template(
        'about_lohesvar.html',
        projects=PROJECTS,
        structured_data=get_profile_structured_data(
            '/about-lohesvar',
            'Lohesvar R S | B.Sc. Computer Science Student in Madurai'
        )
    )

@app.route('/robots.txt')
def robots_txt():
    robots = (
        'User-agent: OAI-SearchBot\n'
        'Allow: /\n'
        'Disallow: /contact\n'
        '\n'
        'User-agent: Claude-SearchBot\n'
        'Allow: /\n'
        'Disallow: /contact\n'
        '\n'
        'User-agent: Claude-User\n'
        'Allow: /\n'
        'Disallow: /contact\n'
        '\n'
        'User-agent: Googlebot\n'
        'Allow: /\n'
        'Disallow: /contact\n'
        '\n'
        'User-agent: bingbot\n'
        'Allow: /\n'
        'Disallow: /contact\n'
        '\n'
        'User-agent: GPTBot\n'
        'Disallow: /\n'
        '\n'
        'User-agent: ClaudeBot\n'
        'Disallow: /\n'
        '\n'
        'User-agent: *\n'
        'Allow: /\n'
        'Disallow: /contact\n'
        f'\nSitemap: {BASE_URL}/sitemap.xml\n'
    )
    return Response(
        robots,
        mimetype='text/plain',
        headers={'Cache-Control': 'public, max-age=3600'}
    )

@app.route('/llms.txt')
def llms_txt():
    llms_path = os.path.join(app.root_path, 'llms.txt')
    return send_file(llms_path, mimetype='text/plain', max_age=3600)

@app.route('/sitemap.xml')
def sitemap_xml():
    urls = [
        f'{BASE_URL}/',
        f'{BASE_URL}/about-lohesvar',
        f'{BASE_URL}/resume',
        f'{BASE_URL}/assets/Projects/gallery-page/index.html'
    ]
    entries = ''.join(
        f'<url><loc>{url}</loc></url>' for url in urls
    )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f'{entries}'
        '</urlset>'
    )
    return Response(
        xml,
        mimetype='application/xml',
        headers={'Cache-Control': 'public, max-age=3600'}
    )

@app.route('/resume')
def serve_resume():
    """Serve the HTML resume preview generated from assets/build_resume.js."""
    resume_path = get_resume_page_path()
    if resume_path and os.path.exists(resume_path):
        return send_file(
            resume_path,
            mimetype='text/html',
            as_attachment=False,
            max_age=3600
        )
    return "Resume not found", 404

@app.route('/assets/<path:filename>')
def serve_assets(filename):
    """Serve any asset (Certificates, Projects, etc.) from the local assets directory."""
    assets_dir = os.path.join(app.root_path, 'assets')
    return send_from_directory_case_insensitive(assets_dir, filename)

@app.route('/static/<path:filename>')
def serve_static_custom(filename):
    """Serve static files with case-insensitive fallback."""
    static_dir = os.path.join(app.root_path, 'static')
    return send_from_directory_case_insensitive(static_dir, filename)

@app.route('/contact', methods=['POST'])
def contact():
    """Handle contact form submissions via AJAX."""
    if request.method == 'POST':
        name = request.form.get('name')
        email = request.form.get('email')
        subject = request.form.get('subject')
        message = request.form.get('message')

        if not all([name, email, subject, message]):
            return jsonify({'success': False, 'message': 'All fields are required.'}), 400

        conn = get_db_connection()
        if not conn:
            return jsonify({'success': False, 'message': 'Database connection failed. Please try again later.'}), 500

        try:
            cursor = conn.cursor()
            query = "INSERT INTO messages (name, email, subject, message) VALUES (%s, %s, %s, %s)"
            values = (name, email, subject, message)
            cursor.execute(query, values)
            conn.commit()
            return jsonify({'success': True, 'message': 'Message sent successfully! I will get back to you soon.'})
        except mysql.connector.Error as err:
            print(f"Error executing database query: {err}")
            return jsonify({'success': False, 'message': 'Failed to save message due to database error.'}), 500
        finally:
            if conn:
                cursor.close()
                conn.close()

if __name__ == '__main__':
    # Run application on 0.0.0.0 to enable local mobile access
    app.run(debug=True, host='0.0.0.0', port=5000)


