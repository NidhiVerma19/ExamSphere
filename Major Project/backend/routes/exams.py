from flask import Blueprint, request, jsonify

exams_bp = Blueprint("exams", __name__)

@exams_bp.route("/", methods=["GET"])
def get_exams():
    return jsonify({"exams": []})

@exams_bp.route("/", methods=["POST"])
def add_exam():
    data = request.json
    return jsonify({"message": "Exam added"})