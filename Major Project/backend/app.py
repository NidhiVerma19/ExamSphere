from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from extensions import db

# Route Blueprints
from routes.auth         import auth_bp
from routes.teachers     import teachers_bp
from routes.exams        import exams_bp
from routes.availability import availability_bp
from routes.duties       import duties_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})
    JWTManager(app)
    db.init_app(app)

    # Debug route
    @app.route("/routes")
    def list_routes():
        return {"routes": [str(rule) for rule in app.url_map.iter_rules()]}

    # Register Blueprints
    app.register_blueprint(auth_bp,          url_prefix="/api/auth")
    app.register_blueprint(teachers_bp,      url_prefix="/api/teachers")
    app.register_blueprint(exams_bp,         url_prefix="/api/exams")
    app.register_blueprint(availability_bp,  url_prefix="/api/availability")
    app.register_blueprint(duties_bp,        url_prefix="/api/duties")

    # Create DB tables
    # FIX: import models INSIDE app_context so SQLAlchemy sees all table classes
    with app.app_context():
        import models  # noqa: F401  <-- CRITICAL, do not remove
        try:
            db.create_all()
            print("All tables created/verified in 'major_project' DB.")
        except Exception as e:
            print(f"DB Error: {e}")
            print("   Make sure MySQL is running and database exists:")
            print("   MySQL: CREATE DATABASE major_project;")

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)