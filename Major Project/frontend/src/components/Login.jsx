import { useState } from "react";
import styles from "./styles";

export default function Login({ teachers, onLogin }) {
const [step, setStep] = useState(1);
const [role, setRole] = useState(null);
const [selectedTeacher, setSelectedTeacher] = useState("");

const handleRoleSelect = (r) => {
    setRole(r);
    if (r === "examcell") {
    onLogin("examcell", null);
    } else {
    setStep(2);
    }
};

const handleTeacherLogin = () => {
    if (!selectedTeacher) return;
    const teacher = teachers.find((t) => t.id === parseInt(selectedTeacher));
    onLogin("teacher", teacher);
};

return (
    <div style={styles.loginContainer}>
    <div style={styles.loginCard}>
        {/* Logo */}
        <div style={styles.logoArea}>
        <div style={styles.logoIcon}>ES</div>
        <h1 style={styles.logoTitle}>ExamSphere</h1>
        <p style={styles.logoSubtitle}>Kanpur Institute of Technology</p>
        </div>

        {step === 1 && (
        <>
            <p style={styles.loginHeading}>Select Your Role</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button style={styles.roleBtn} onClick={() => handleRoleSelect("examcell")}>
                <span style={styles.roleBtnIcon}>🏛️</span>
                <div>
                <div style={styles.roleBtnTitle}>Exam Cell</div>
                <div style={styles.roleBtnSub}>Schedule exams & allocate duties</div>
                </div>
            </button>
            <button style={styles.roleBtn} onClick={() => handleRoleSelect("teacher")}>
                <span style={styles.roleBtnIcon}>👤</span>
                <div>
                <div style={styles.roleBtnTitle}>Teacher / Faculty</div>
                <div style={styles.roleBtnSub}>Update availability & view duties</div>
                </div>
            </button>
            </div>
        </>
        )}

        {step === 2 && (
        <>
            <p style={styles.loginHeading}>Select Your Name</p>
            <select
            style={styles.select}
            value={selectedTeacher}
            onChange={(e) => setSelectedTeacher(e.target.value)}
            >
            <option value="">-- Select Teacher --</option>
            {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                {t.name} ({t.dept})
                </option>
            ))}
            </select>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button style={styles.backBtn} onClick={() => setStep(1)}>
                ← Back
            </button>
            <button style={styles.loginBtn} onClick={handleTeacherLogin} disabled={!selectedTeacher}>
                Login →
            </button>
            </div>
        </>
        )}

        <p style={styles.footerNote}>Session 2025–26 | KIT Kanpur | AKTU</p>
    </div>
    </div>
);
}