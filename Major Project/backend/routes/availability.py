from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from models.teacher_model import Teacher
from models.exam_model    import Examination

availability_bp = Blueprint("availability", __name__)


def _times_overlap(s1: str, e1: str, s2: str, e2: str) -> bool:
    """
    Check karo ki do time ranges overlap karti hain ya nahi.
    Format: "HH:MM"  (24-hour)
    """
    return not (e1 <= s2 or s1 >= e2)


@availability_bp.route("/", methods=["GET"])
@jwt_required()
def get_availability():
    """
    GET /api/availability/?exam_id=<id>
    → Exam ke time slot mein kaun kaun free hai
    """
    exam_id = request.args.get("exam_id", type=int)
    if not exam_id:
        return jsonify({"error": "exam_id query parameter required hai"}), 400

    exam = Examination.query.get(exam_id)
    if not exam:
        return jsonify({"error": "Exam nahi mila"}), 404

    already_allocated = {a.teacher_id for a in exam.allocations}

    free_teachers = []
    for teacher in Teacher.query.filter_by(status="present").all():

        # Absent teacher → skip
        if teacher.availability == "absent":
            continue

        # Already allocated → skip
        if teacher.id in already_allocated:
            continue

        # Check: teacher ki availability range exam ke time se overlap karti hai?
        # Agar teacher "busy" hai aur uski time range overlap karti hai → skip
        if teacher.availability == "busy":
            if _times_overlap(
                teacher.from_time, teacher.to_time,
                exam.start_time,   exam.end_time
            ):
                continue

        free_teachers.append(teacher.to_dict())

    return jsonify({
        "exam":         exam.to_dict(),
        "freeTeachers": free_teachers,
        "count":        len(free_teachers),
    }), 200


@availability_bp.route("/current", methods=["GET"])
@jwt_required()
def current_availability():
    """GET /api/availability/current → sabhi teachers ki abhi ki status"""
    teachers = Teacher.query.all()
    present  = [t.to_dict() for t in teachers if t.status == "present"]
    absent   = [t.to_dict() for t in teachers if t.status == "absent"]
    return jsonify({
        "present": present,
        "absent":  absent,
        "total":   len(teachers),
    }), 200