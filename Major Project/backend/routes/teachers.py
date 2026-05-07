from flask import Blueprint, jsonify

teachers_bp = Blueprint("teachers", __name__)

@teachers_bp.route("/", methods=["GET"])
def get_teachers():
    return jsonify({"teachers": []})