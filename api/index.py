import sys
import os

# Add backend directory to sys.path so app modules import properly
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Ensure database tables and seed data exist on Vercel Serverless cold starts
try:
    from app.database import init_db
    from app.seed_data import seed
    init_db()
    seed()
except Exception as e:
    import logging
    logging.getLogger("api.index").warning(f"Serverless DB init: {e}")

from app.main import app

# Handler export for Vercel Python Serverless
handler = app
