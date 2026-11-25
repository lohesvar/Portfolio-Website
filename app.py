import os
import mysql.connector
from flask import Flask, render_template, request, jsonify, send_file, send_from_directory
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'default_secret_key')

# Database Configuration
def get_db_connection():
    try:
        conn = mysql.connector.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', 'lohesvar'),
            database=os.getenv('DB_NAME', 'portfolio_db')
        )
        return conn
    except mysql.connector.Error as err:
        print(f"Error connecting to MySQL Database: {err}")
        return None

PROJECTS = [
    {
        'title': 'Gallery Page',
        'description': 'An interactive and visually stunning image gallery showcasing curated photography with smooth filters.',
        'thumbnail': '/assets/Projects/gallery-page/thumbnail.png',
        'live_link': '/assets/Projects/gallery-page/index.html'
    },
    {
        'title': 'Eloa',
        'description': 'A personal productivity application that brings notes and task management together in one place.',
        'thumbnail': None,
        'technologies': ['Python', 'Flask', 'PostgreSQL', 'Supabase'],
        'live_link': 'https://eloa-4vtf7qt25-rslohesvar-2091.vercel.app'
    },
    {
        'title': 'NoteFlow',
        'description': 'A minimal, full-stack note-taking application that lets users create, organize, share, and manage notes.',
        'thumbnail': '/assets/Projects/noteflow/thumbnail.svg',
        'category': 'Full-Stack Development',
        'technologies': ['Python', 'Flask', 'Supabase PostgreSQL', 'HTML', 'CSS', 'JavaScript', 'Vercel'],
        'live_link': 'https://noteflow-eta-two.vercel.app/login',
        'link_label': 'Live Demo'
    },
    {
        'title': 'Perspy',
        'description': 'A video-sharing and custom display platform featuring upload simulations and interactive layouts.',
        'thumbnail': None,
        'live_link': 'http://localhost:5002'
    }
]

def send_from_directory_case_insensitive(base_dir, path):
    """Serve a file from base_dir with case-insensitive path matching for Linux servers like Vercel."""
    full_path = os.path.join(base_dir, path)
    if os.path.exists(full_path) and os.path.isfile(full_path):
        return send_file(full_path)
    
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
        return send_file(current)
    return "File not found", 404

def get_latest_resume():
    assets_dir = os.path.join(app.root_path, 'assets')
    if not os.path.exists(assets_dir):
        return None
    files = [os.path.join(assets_dir, f) for f in os.listdir(assets_dir) if os.path.isfile(os.path.join(assets_dir, f))]
    resume_files = [f for f in files if any(kw in os.path.basename(f).lower() for kw in ['resume', 'cv'])]
    if not resume_files:
        resume_files = files
    if not resume_files:
        return None
    return max(resume_files, key=os.path.getmtime)

@app.route('/')
def index():
    """Render the main portfolio page."""
    return render_template('index.html', projects=PROJECTS)

@app.route('/resume')
def serve_resume():
    """Find and serve the most recently updated resume file."""
    resume_path = get_latest_resume()
    if resume_path and os.path.exists(resume_path):
        filename = os.path.basename(resume_path)
        ext = os.path.splitext(filename)[1].lower()
        as_attachment = ext not in ['.pdf', '.txt']
        return send_file(resume_path, as_attachment=as_attachment, download_name=filename)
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


