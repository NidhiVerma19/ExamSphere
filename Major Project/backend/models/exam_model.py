from extensions import db
from datetime import datetime


class Examination(db.Model):
    __tablename__ = "examinations"

    id         = db.Column(db.Integer, primary_key=True)
    subject    = db.Column(db.String(150), nullable=False)
    branch     = db.Column(db.String(30))
    semester   = db.Column(db.String(10))
    exam_date  = db.Column(db.Date,        nullable=False)
    start_time = db.Column(db.String(5),   nullable=False)
    end_time   = db.Column(db.String(5),   nullable=False)
    venue      = db.Column(db.String(100))
    required   = db.Column(db.Integer, default=2)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship → duty allocations
    allocations = db.relationship(
        "DutyAllocation",
        back_populates="exam",
        cascade="all, delete-orphan"
    )

    def to_dict(self):
        allocated_ids = [d.teacher_id for d in self.allocations]
        return {
            "id":       self.id,
            "subject":  self.subject,
            "branch":   self.branch   or "",
            "semester": self.semester or "",
            "date":     str(self.exam_date),
            "time":     self.start_time,
            "endTime":  self.end_time,
            "venue":    self.venue    or "",
            "required": self.required,
            "allocated": allocated_ids,
        }