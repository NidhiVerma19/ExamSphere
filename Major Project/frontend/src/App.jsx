import { useState } from "react";
import Login from "./components/Login";
import ExamCellDashboard from "./components/ExamCellDashboard";
import TeacherDashboard from "./components/TeacherDashboard";

const INITIAL_TEACHERS = [
{ id: 1, name: "Dr. Priya Sharma", dept: "CSE", designation: "Associate Professor", subjects: "AIML, Data Science" },
{ id: 2, name: "Prof. Rahul Gupta", dept: "CSE", designation: "Assistant Professor", subjects: "Web Development, DBMS" },
{ id: 3, name: "Dr. Anjali Mishra", dept: "ECE", designation: "Professor", subjects: "Electronics, Signals" },
{ id: 4, name: "Prof. Vikram Singh", dept: "ME", designation: "Assistant Professor", subjects: "Thermodynamics, Fluid Mechanics" },
{ id: 5, name: "Dr. Neha Tayal", dept: "CSE", designation: "Assistant Professor", subjects: "Operating Systems, Networks" },
{ id: 6, name: "Prof. Amit Kumar", dept: "EE", designation: "Associate Professor", subjects: "Power Systems, Circuit Theory" },
];

const INITIAL_EXAMS = [
{ id: 1, subject: "B.Tech CSE - OSE (AI)", branch: "CSE", date: "2026-05-05", time: "10:00", endTime: "13:00", venue: "Block A – Hall 1", required: 3, allocated: [] },
{ id: 2, subject: "B.Tech ECE - Signals & Systems", branch: "ECE", date: "2026-05-06", time: "09:00", endTime: "12:00", venue: "Block B – Hall 2", required: 2, allocated: [] },
{ id: 3, subject: "B.Tech ME - Fluid Mechanics", branch: "ME", date: "2026-05-07", time: "14:00", endTime: "17:00", venue: "Block C – Hall 3", required: 2, allocated: [] },
];

export default function App() {
const [role, setRole] = useState(null);
const [currentTeacher, setCurrentTeacher] = useState(null);

const [teachers, setTeachers] = useState(
    INITIAL_TEACHERS.map((t) => ({
    ...t,
    status: "present",
    availability: "free",
    fromTime: "09:00",
    toTime: "17:00",
    substitute: "",
    notes: "",
    notifications: [],
    duties: [],
    }))
);

const [exams, setExams] = useState(INITIAL_EXAMS);
const [examCellLog, setExamCellLog] = useState([]);

function allocateDuty(examId, teacherId) {
    const teacher = teachers.find((t) => t.id === teacherId);
    const exam = exams.find((e) => e.id === examId);
    if (!teacher || !exam || exam.allocated.includes(teacherId)) return;

    setExams((prev) =>
    prev.map((e) =>
        e.id === examId ? { ...e, allocated: [...e.allocated, teacherId] } : e
    )
    );

    const notif = {
    id: Date.now(),
    message: `Duty Assigned: ${exam.subject} on ${exam.date} at ${exam.time}, Venue: ${exam.venue}`,
    read: false,
    time: new Date().toLocaleTimeString(),
    };

    setTeachers((prev) =>
    prev.map((t) =>
        t.id === teacherId
        ? { ...t, notifications: [notif, ...t.notifications], duties: [...t.duties, examId] }
        : t
    )
    );

    setExamCellLog((prev) => [
    { id: Date.now() + 1, message: `✓ ${teacher.name} → ${exam.subject}`, time: new Date().toLocaleTimeString() },
    ...prev,
    ]);
}

function updateTeacherAvailability(teacherId, data) {
    setTeachers((prev) =>
    prev.map((t) =>
        t.id === teacherId
        ? {
            ...t,
            availability: data.availability,
            status: data.availability === "absent" ? "absent" : "present",
            fromTime: data.fromTime,
            toTime: data.toTime,
            substitute: data.substitute,
            notes: data.notes,
            }
        : t
    )
    );
    if (currentTeacher && currentTeacher.id === teacherId) {
    setCurrentTeacher((prev) => ({ ...prev, ...data, status: data.availability === "absent" ? "absent" : "present" }));
    }
}

function addExam(exam) {
    setExams((prev) => [
    ...prev,
    { ...exam, id: Date.now(), allocated: [] },
    ]);
}

function markTeacherNotifsRead(teacherId) {
    setTeachers((prev) =>
    prev.map((t) =>
        t.id === teacherId
        ? { ...t, notifications: t.notifications.map((n) => ({ ...n, read: true })) }
        : t
    )
    );
}

const handleLogin = (selectedRole, selectedTeacher) => {
    setRole(selectedRole);
    if (selectedRole === "teacher") setCurrentTeacher(selectedTeacher);
};

const handleLogout = () => {
    setRole(null);
    setCurrentTeacher(null);
};

if (!role) return <Login teachers={INITIAL_TEACHERS} onLogin={handleLogin} />;

if (role === "teacher") {
    const teacherData = teachers.find((t) => t.id === currentTeacher.id);
    return (
    <TeacherDashboard
        teacher={teacherData}
        exams={exams}
        onUpdateAvailability={updateTeacherAvailability}
        onMarkNotifsRead={markTeacherNotifsRead}
        onLogout={handleLogout}
    />
    );
}

return (
    <ExamCellDashboard
    teachers={teachers}
    exams={exams}
    examCellLog={examCellLog}
    onAllocateDuty={allocateDuty}
    onAddExam={addExam}
    onLogout={handleLogout}
    />
);
}