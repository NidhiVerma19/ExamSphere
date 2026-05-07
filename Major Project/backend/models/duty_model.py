from extensions import db

class Duty(db.Model):
    __tablename__ = "duties"

    id = db.Column(db.Integer, primary_key=True)
    teacher_id = db.Column(db.Integer, db.ForeignKey("teachers.id"))
    exam_id = db.Column(db.Integer, db.ForeignKey("exams.id"))