from flask import Blueprint, request, jsonify

duties_bp = Blueprint("duties", __name__)

@duties_bp.route("/allocate", methods=["POST"])
def allocate():
    data = request.json
    return jsonify({"message": "Duty allocated"})