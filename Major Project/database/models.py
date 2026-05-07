from extensions import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = "users"
    id       = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role     = db.Column(db.Enum("examcell", "teacher", "admin"), default="teacher")
    email    = db.Column(db.String(120), unique=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {"id": self.id, "username": self.username, "role": self.role, "email": self.email}


class Department(db.Model):
    __tablename__ = "departments"
    id       = db.Column(db.Integer, primary_key=True)
    name     = db.Column(db.String(100), nullable=False)
    code     = db.Column(db.String(10), nullable=False)
    head_id  = db.Column(db.Integer, db.ForeignKey("teachers.id"), nullable=True)
    teachers = db.relationship("Teacher", back_populates="department", foreign_keys="Teacher.dept_id")


class Teacher(db.Model):
    __tablename__ = "teachers"
    id          = db.Column(db.Integer, primary_key=True)
    name        = db.Column(db.String(100), nullable=False)
    dept_id     = db.Column(db.Integer, db.ForeignKey("departments.id"))
    designation = db.Column(db.String(80), nullable=False)
    subjects    = db.Column(db.Text)
    email       = db.Column(db.String(120), unique=True)
    phone       = db.Column(db.String(15))
    status      = db.Column(db.Enum("present", "absent"), default="present")
    availability = db.Column(db.Enum("free", "busy", "absent"), default="free")
    from_time   = db.Column(db.String(5), default="09:00")
    to_time     = db.Column(db.String(5), default="17:00")
    substitute  = db.Column(db.String(100))
    notes       = db.Column(db.Text)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    department  = db.relationship("Department", back_populates="teachers", foreign_keys=[dept_id])
    timetable   = db.relationship("TimetableEntry", back_populates="teacher", cascade="all, delete-orphan")
    duties      = db.relationship("DutyAllocation", back_populates="teacher", cascade="all, delete-orphan")
    notifications = db.relationship("Notification", back_populates="teacher", cascade="all, delete-orphan")

    def to_dict(self):
        dept = self.department
        return {
            "id": self.id,
            "name": self.name,
            "dept": dept.code if dept else "",
            "dept_name": dept.name if dept else "",
            "designation": self.designation,
            "subjects": self.subjects,
            "email": self.email,
            "status": self.status,
            "availability": self.availability,
            "fromTime": self.from_time,
            "toTime": self.to_time,
            "substitute": self.substitute or "",
            "notes": self.notes or "",
            "duties": [d.exam_id for d in self.duties],
            "notifications": [n.to_dict() for n in sorted(self.notifications, key=lambda x: x.created_at, reverse=True)],
        }


class TimetableEntry(db.Model):
    __tablename__ = "timetable_entries"
    id          = db.Column(db.Integer, primary_key=True)
    teacher_id  = db.Column(db.Integer, db.ForeignKey("teachers.id"), nullable=False)
    day_of_week = db.Column(db.Integer, nullable=False)  # 1=Mon … 6=Sat
    start_time  = db.Column(db.String(5), nullable=False)
    end_time    = db.Column(db.String(5), nullable=False)
    subject     = db.Column(db.String(100), nullable=False)
    classroom   = db.Column(db.String(20))
    semester    = db.Column(db.String(10))

    teacher = db.relationship("Teacher", back_populates="timetable")

    def to_dict(self):
        return {
            "id": self.id, "teacherId": self.teacher_id,
            "dayOfWeek": self.day_of_week, "startTime": self.start_time,
            "endTime": self.end_time, "subject": self.subject,
            "classroom": self.classroom, "semester": self.semester,
        }


class Examination(db.Model):
    __tablename__ = "examinations"
    id          = db.Column(db.Integer, primary_key=True)
    subject     = db.Column(db.String(150), nullable=False)
    branch      = db.Column(db.String(30))
    semester    = db.Column(db.String(10))
    exam_date   = db.Column(db.Date, nullable=False)
    start_time  = db.Column(db.String(5), nullable=False)
    end_time    = db.Column(db.String(5), nullable=False)
    venue       = db.Column(db.String(100))
    required    = db.Column(db.Integer, default=2)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    allocations = db.relationship("DutyAllocation", back_populates="exam", cascade="all, delete-orphan")

    def to_dict(self):
        allocated_ids = [d.teacher_id for d in self.allocations]
        return {
            "id": self.id,
            "subject": self.subject,
            "branch": self.branch,
            "date": str(self.exam_date),
            "time": self.start_time,
            "endTime": self.end_time,
            "venue": self.venue,
            "required": self.required,
            "allocated": allocated_ids,
        }


class DutyAllocation(db.Model):
    __tablename__ = "duty_allocations"
    id           = db.Column(db.Integer, primary_key=True)
    exam_id      = db.Column(db.Integer, db.ForeignKey("examinations.id"), nullable=False)
    teacher_id   = db.Column(db.Integer, db.ForeignKey("teachers.id"), nullable=False)
    allocated_by = db.Column(db.Integer, db.ForeignKey("users.id"))
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    status       = db.Column(db.Enum("assigned", "confirmed", "cancelled"), default="assigned")

    exam    = db.relationship("Examination", back_populates="allocations")
    teacher = db.relationship("Teacher", back_populates="duties")

    def to_dict(self):
        return {
            "id": self.id, "examId": self.exam_id, "teacherId": self.teacher_id,
            "status": self.status, "createdAt": str(self.created_at),
        }


class Notification(db.Model):
    __tablename__ = "notifications"
    id         = db.Column(db.Integer, primary_key=True)
    teacher_id = db.Column(db.Integer, db.ForeignKey("teachers.id"), nullable=False)
    message    = db.Column(db.Text, nullable=False)
    is_read    = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    teacher = db.relationship("Teacher", back_populates="notifications")

    def to_dict(self):
        return {
            "id": self.id, "message": self.message,
            "read": self.is_read, "time": self.created_at.strftime("%I:%M %p"),
        }