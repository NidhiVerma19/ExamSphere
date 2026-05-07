from extensions import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


class Department(db.Model):
    __tablename__ = "departments"

    id       = db.Column(db.Integer, primary_key=True)
    name     = db.Column(db.String(100), nullable=False)
    code     = db.Column(db.String(10),  nullable=False)

    # Relationship → teachers
    teachers = db.relationship(
        "Teacher",
        back_populates="department",
        foreign_keys="Teacher.dept_id"
    )

    def to_dict(self):
        return {"id": self.id, "name": self.name, "code": self.code}


class Teacher(db.Model):
    __tablename__ = "teachers"

    id           = db.Column(db.Integer, primary_key=True)
    name         = db.Column(db.String(100), nullable=False)
    dept_id      = db.Column(db.Integer, db.ForeignKey("departments.id"), nullable=True)
    designation  = db.Column(db.String(80),  nullable=False, default="Assistant Professor")
    subjects     = db.Column(db.Text)
    email        = db.Column(db.String(120), unique=True)
    phone        = db.Column(db.String(15))

    # Availability fields (teacher khud update karega)
    status       = db.Column(db.Enum("present", "absent"),          default="present")
    availability = db.Column(db.Enum("free", "busy", "absent"),     default="free")
    from_time    = db.Column(db.String(5), default="09:00")
    to_time      = db.Column(db.String(5), default="17:00")
    substitute   = db.Column(db.String(100))
    notes        = db.Column(db.Text)

    created_at   = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    department    = db.relationship("Department", back_populates="teachers", foreign_keys=[dept_id])
    duties        = db.relationship("DutyAllocation", back_populates="teacher", cascade="all, delete-orphan")
    notifications = db.relationship("Notification",   back_populates="teacher", cascade="all, delete-orphan")

    def to_dict(self):
        dept = self.department
        return {
            "id":           self.id,
            "name":         self.name,
            "dept":         dept.code if dept else "",
            "dept_name":    dept.name if dept else "",
            "designation":  self.designation,
            "subjects":     self.subjects     or "",
            "email":        self.email        or "",
            "phone":        self.phone        or "",
            "status":       self.status,
            "availability": self.availability,
            "fromTime":     self.from_time,
            "toTime":       self.to_time,
            "substitute":   self.substitute   or "",
            "notes":        self.notes        or "",
            "duties": [d.exam_id for d in self.duties],
            "notifications": [
                n.to_dict()
                for n in sorted(self.notifications, key=lambda x: x.created_at, reverse=True)
            ],
        }


class User(db.Model):
    __tablename__ = "users"

    id            = db.Column(db.Integer, primary_key=True)
    username      = db.Column(db.String(80),  unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role          = db.Column(db.Enum("examcell", "teacher", "admin"), default="teacher")
    email         = db.Column(db.String(120), unique=True)
    teacher_id    = db.Column(db.Integer, db.ForeignKey("teachers.id"), nullable=True)
    created_at    = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id":       self.id,
            "username": self.username,
            "role":     self.role,
            "email":    self.email or "",
        }