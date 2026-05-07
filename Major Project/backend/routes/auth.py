from flask import Blueprint, request, jsonify

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    # ✅ HARD-CODED LOGIN (for testing)
    if email == "admin@gmail.com" and password == "123456":
        return jsonify({
            "message": "Login success",
            "access_token": "admin-token"
        })

    if email == "teacher@gmail.com" and password == "123456":
        return jsonify({
            "message": "Login success",
            "access_token": "teacher-token"
        })

    return jsonify({"message": "Invalid credentials"}), 401