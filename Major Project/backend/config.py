import os
from datetime import timedelta

class Config:
    SECRET_KEY = "examsphere-secret-key"
    JWT_SECRET_KEY = "jwt-secret-key"

    # ✅ XAMPP MySQL Connection
    # Default XAMPP settings:
    # user = root
    # password = "" (empty)
    # host = localhost
    # port = 3306

    SQLALCHEMY_DATABASE_URI = "mysql+pymysql://root:@localhost:3306/major_project"

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)