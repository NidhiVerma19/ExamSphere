import { useState } from "react";
import styles from "./styles";

const AVATAR_COLORS = ["#0B2545","#1B3A6B","#2D5282","#1E5C3A","#7C3AED","#B45309","#DC2626","#0D5073"];

function avatarInitials(name) {
return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function avatarColor(id) {
return AVATAR_COLORS[(id - 1) % AVATAR_COLORS.length];
}

export default function ExamCellDashboard({ teachers, exams, examCellLog, onAllocateDuty, onAddExam, onLogout }) {
const [activeView, setActiveView] = useState("dashboard");
const [showNotifs, setShowNotifs] = useState(false);
const [selectedExam, setSelectedExam] = useState(null);
const [newExam, setNewExam] = useState({ subject: "", branch: "", date: "", time: "", endTime: "", venue: "", required: 2 });
const [showAddExam, setShowAddExam] = useState(false);

const presentTeachers = teachers.filter((t) => t.status === "present");
const absentTeachers = teachers.filter((t) => t.status === "absent");
const pendingDuties = exams.reduce((acc, e) => acc + Math.max(0, e.required - e.allocated.length), 0);

function getFreeTeachersForExam(exam) {
    return presentTeachers.filter(
    (t) => t.availability !== "absent" && !exam.allocated.includes(t.id)
    );
}

function handleAddExam(e) {
    e.preventDefault();
    if (!newExam.subject || !newExam.date || !newExam.time) return;
    onAddExam(newExam);
    setNewExam({ subject: "", branch: "", date: "", time: "", endTime: "", venue: "", required: 2 });
    setShowAddExam(false);
}

const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "🏠" },
    { id: "exams", label: "Exam Schedule", icon: "📋" },
    { id: "allocate", label: "Duty Allocation", icon: "✅" },
    { id: "teachers", label: "Teachers", icon: "👥" },
    { id: "reports", label: "Activity Log", icon: "📊" },
];

return (
    <div style={styles.appContainer}>
      {/* Sidebar */}
    <div style={styles.sidebar}>
        <div style={styles.sidebarLogo}>
        <p style={styles.sidebarLogoTitle}>ExamSphere</p>
        <p style={styles.sidebarLogoSub}>Exam Cell Portal</p>
        </div>
        <div style={styles.sidebarNav}>
        {navItems.map((item) => (
            <div key={item.id} style={styles.navItem(activeView === item.id)} onClick={() => setActiveView(item.id)}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
            </div>
        ))}
        </div>
        <div style={styles.sidebarFooter}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>Powered by EduDuty · KIT Kanpur</div>
        <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
        </div>
    </div>

      {/* Main */}
    <div style={styles.mainContent}>
        {/* Top Bar */}
        <div style={styles.topBar}>
        <span style={styles.topBarTitle}>
            {navItems.find((n) => n.id === activeView)?.label || "Dashboard"}
        </span>
        <div style={styles.topBarRight}>
            <div style={styles.notifBell} onClick={() => setShowNotifs(!showNotifs)}>
            🔔
            {examCellLog.length > 0 && (
                <span style={styles.notifBadge}>{examCellLog.length > 9 ? "9+" : examCellLog.length}</span>
            )}
            </div>
            <span style={{ fontSize: 13, color: "#64748B" }}>Exam Cell Admin</span>
        </div>
        </div>

        {/* Notification Drawer */}
        {showNotifs && (
        <div style={{ position: "fixed", top: 60, right: 0, width: 320, background: "#fff", borderLeft: "1px solid #E2E8F0", boxShadow: "-4px 0 20px rgba(0,0,0,0.1)", zIndex: 200, maxHeight: "80vh", overflowY: "auto", padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#0B2545" }}>Activity Log</span>
            <span style={{ cursor: "pointer", fontSize: 18, color: "#94A3B8" }} onClick={() => setShowNotifs(false)}>✕</span>
            </div>
            {examCellLog.length === 0 ? (
            <div style={styles.emptyState}>No activity yet</div>
            ) : (
            examCellLog.map((n) => (
                <div key={n.id} style={styles.notifItem(true)}>
                <div style={styles.notifMsg}>{n.message}</div>
                <div style={styles.notifTime}>{n.time}</div>
                </div>
            ))
            )}
        </div>
        )}

        {/* Page Content */}
        <div style={styles.pageBody}>
          {/* ── DASHBOARD ── */}
        {activeView === "dashboard" && (
            <>
            <div style={styles.statsGrid}>
                <div style={styles.statCard("#0B2545")}>
                <div style={styles.statLabel}>Total Teachers</div>
                <div style={styles.statValue}>{teachers.length}</div>
                <div style={styles.statSub}>All departments</div>
                </div>
                <div style={styles.statCard("#059669")}>
                <div style={styles.statLabel}>Present Today</div>
                <div style={styles.statValue}>{presentTeachers.length}</div>
                <div style={styles.statSub}>Available for duty</div>
                </div>
                <div style={styles.statCard("#DC2626")}>
                <div style={styles.statLabel}>Absent Today</div>
                <div style={styles.statValue}>{absentTeachers.length}</div>
                <div style={styles.statSub}>Not available</div>
                </div>
                <div style={styles.statCard("#D97706")}>
                <div style={styles.statLabel}>Pending Duties</div>
                <div style={styles.statValue}>{pendingDuties}</div>
                <div style={styles.statSub}>Need allocation</div>
                </div>
            </div>

            <div style={styles.twoCol}>
                {/* Present Teachers */}
                <div style={styles.card}>
                <div style={styles.cardTitle}>✅ Present Teachers ({presentTeachers.length})</div>
                {presentTeachers.length === 0 ? <div style={styles.emptyState}>No teachers present</div> : presentTeachers.map((t) => (
                    <div key={t.id} style={styles.teacherRow}>
                    <div style={styles.teacherAvatar(avatarColor(t.id))}>{avatarInitials(t.name)}</div>
                    <div style={styles.teacherInfo}>
                        <div style={styles.teacherName}>{t.name}</div>
                        <div style={styles.teacherMeta}>{t.dept} · {t.designation}</div>
                    </div>
                    <span style={styles.badge(t.availability === "busy" ? "yellow" : t.availability === "free" ? "green" : "red")}>
                        {t.availability === "free" ? "Free" : t.availability === "busy" ? "Busy" : "Absent"}
                    </span>
                    </div>
                ))}
                </div>

                {/* Absent Teachers */}
                <div style={styles.card}>
                <div style={styles.cardTitle}>❌ Absent Teachers ({absentTeachers.length})</div>
                {absentTeachers.length === 0 ? (
                    <div style={styles.emptyState}>All teachers are present today 🎉</div>
                ) : absentTeachers.map((t) => (
                    <div key={t.id} style={styles.teacherRow}>
                    <div style={styles.teacherAvatar("#94A3B8")}>{avatarInitials(t.name)}</div>
                    <div style={styles.teacherInfo}>
                        <div style={styles.teacherName}>{t.name}</div>
                        <div style={styles.teacherMeta}>{t.dept} · {t.designation}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                        <span style={styles.badge("red")}>Absent</span>
                        {t.substitute && <div style={{ fontSize: 11, color: "#64748B", marginTop: 3 }}>Sub: {t.substitute}</div>}
                    </div>
                    </div>
                ))}
                </div>
            </div>

              {/* Upcoming Exams */}
            <div style={styles.card}>
                <div style={styles.cardTitle}>📅 Upcoming Exams</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {exams.map((exam) => (
                    <div key={exam.id} style={styles.examCard}>
                    <div style={styles.examTitle}>{exam.subject}</div>
                    <div style={styles.examMeta}>
                        <span>📅 {exam.date}</span>
                        <span>⏰ {exam.time}–{exam.endTime}</span>
                        <span>📍 {exam.venue}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 12, color: "#64748B" }}>Invigilators: {exam.allocated.length}/{exam.required}</span>
                        <span style={styles.badge(exam.allocated.length >= exam.required ? "green" : "yellow")}>
                        {exam.allocated.length >= exam.required ? "Filled" : "Pending"}
                        </span>
                    </div>
                    </div>
                ))}
                </div>
            </div>
            </>
        )}

          {/* ── EXAM SCHEDULE ── */}
        {activeView === "exams" && (
            <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: "#0B2545" }}>All Examinations</span>
                <button style={styles.primaryBtn} onClick={() => setShowAddExam(!showAddExam)}>
                {showAddExam ? "Cancel" : "+ Add Exam"}
                </button>
            </div>

            {showAddExam && (
                <div style={styles.card}>
                <div style={styles.cardTitle}>Add New Examination</div>
                <form onSubmit={handleAddExam}>
                    <div style={styles.twoCol}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Exam Subject / Title</label>
                        <input style={styles.input} placeholder="e.g. B.Tech CSE - Data Structures" value={newExam.subject} onChange={(e) => setNewExam({ ...newExam, subject: e.target.value })} required />
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Branch</label>
                        <input style={styles.input} placeholder="e.g. CSE, ECE, ME" value={newExam.branch} onChange={(e) => setNewExam({ ...newExam, branch: e.target.value })} />
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Date</label>
                        <input style={styles.input} type="date" value={newExam.date} onChange={(e) => setNewExam({ ...newExam, date: e.target.value })} required />
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Start Time</label>
                        <input style={styles.input} type="time" value={newExam.time} onChange={(e) => setNewExam({ ...newExam, time: e.target.value })} required />
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>End Time</label>
                        <input style={styles.input} type="time" value={newExam.endTime} onChange={(e) => setNewExam({ ...newExam, endTime: e.target.value })} />
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Venue</label>
                        <input style={styles.input} placeholder="Block A – Hall 1" value={newExam.venue} onChange={(e) => setNewExam({ ...newExam, venue: e.target.value })} />
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Invigilators Required</label>
                        <input style={styles.input} type="number" min={1} max={10} value={newExam.required} onChange={(e) => setNewExam({ ...newExam, required: parseInt(e.target.value) || 2 })} />
                    </div>
                    </div>
                    <button type="submit" style={styles.primaryBtn}>Save Examination</button>
                </form>
                </div>
            )}

            {exams.map((exam) => (
                <div key={exam.id} style={{ ...styles.card, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#0B2545", marginBottom: 8 }}>{exam.subject}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 13, color: "#64748B" }}>
                        <span>📅 {exam.date}</span>
                        <span>⏰ {exam.time} – {exam.endTime}</span>
                        <span>📍 {exam.venue}</span>
                        <span>🎓 Branch: {exam.branch || "—"}</span>
                    </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                    <span style={styles.badge(exam.allocated.length >= exam.required ? "green" : "yellow")}>
                        {exam.allocated.length}/{exam.required} Invigilators
                    </span>
                    </div>
                </div>
                {exam.allocated.length > 0 && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #E2E8F0" }}>
                    <div style={{ fontSize: 12, color: "#64748B", marginBottom: 6 }}>Allocated Teachers:</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {exam.allocated.map((tid) => {
                        const t = teachers.find((tc) => tc.id === tid);
                        return t ? <span key={tid} style={styles.badge("navy")}>{t.name}</span> : null;
                        })}
                    </div>
                    </div>
                )}
                </div>
            ))}
            </>
        )}

          {/* ── DUTY ALLOCATION ── */}
        {activeView === "allocate" && (
            <>
            <div style={styles.twoCol}>
                {/* Left: Select Exam */}
                <div style={styles.card}>
                <div style={styles.cardTitle}>Select Examination</div>
                {exams.map((exam) => (
                    <div
                    key={exam.id}
                    style={{
                        ...styles.examCard,
                        border: selectedExam?.id === exam.id ? "2px solid #0B2545" : "1px solid #E2E8F0",
                        cursor: "pointer",
                        background: selectedExam?.id === exam.id ? "#E8EEF7" : "#F8FAFC",
                    }}
                    onClick={() => setSelectedExam(exam)}
                    >
                    <div style={styles.examTitle}>{exam.subject}</div>
                    <div style={{ fontSize: 12, color: "#64748B", marginBottom: 6 }}>
                        {exam.date} · {exam.time} · {exam.venue}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 12, color: "#64748B" }}>Need: {exam.required}, Allocated: {exam.allocated.length}</span>
                        {exam.allocated.length >= exam.required && <span style={styles.badge("green")}>Full</span>}
                    </div>
                    </div>
                ))}
                </div>

                {/* Right: Free Teachers */}
                <div style={styles.card}>
                <div style={styles.cardTitle}>
                    {selectedExam ? `Free Teachers for: ${selectedExam.subject}` : "Select an exam first"}
                </div>
                {!selectedExam ? (
                    <div style={styles.emptyState}>← Select an examination to see available teachers</div>
                ) : getFreeTeachersForExam(selectedExam).length === 0 ? (
                    <div style={styles.emptyState}>No free teachers available for this slot</div>
                ) : (
                    getFreeTeachersForExam(selectedExam).map((t) => (
                    <div key={t.id} style={{ ...styles.teacherRow, alignItems: "flex-start" }}>
                        <div style={styles.teacherAvatar(avatarColor(t.id))}>{avatarInitials(t.name)}</div>
                        <div style={styles.teacherInfo}>
                        <div style={styles.teacherName}>{t.name}</div>
                        <div style={styles.teacherMeta}>{t.dept} · {t.designation}</div>
                        <div style={{ fontSize: 11, color: "#64748B" }}>
                            {t.availability === "free" ? `Free: ${t.fromTime}–${t.toTime}` : "Partially available"}
                        </div>
                        {t.notes && <div style={{ fontSize: 11, color: "#94A3B8", fontStyle: "italic" }}>Note: {t.notes}</div>}
                        </div>
                        <button
                        style={styles.greenBtn}
                        onClick={() => {
                            onAllocateDuty(selectedExam.id, t.id);
                            setSelectedExam((prev) => ({ ...prev, allocated: [...prev.allocated, t.id] }));
                        }}
                        disabled={selectedExam.allocated.includes(t.id)}
                        >
                        {selectedExam.allocated.includes(t.id) ? "✓ Allocated" : "Allocate"}
                        </button>
                    </div>
                    ))
                )}

                {selectedExam && selectedExam.allocated.length > 0 && (
                    <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #E2E8F0" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#64748B", marginBottom: 8 }}>Already Allocated:</div>
                    {selectedExam.allocated.map((tid) => {
                        const t = teachers.find((tc) => tc.id === tid);
                        return t ? (
                        <div key={tid} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                            <div style={styles.teacherAvatar(avatarColor(t.id))}>{avatarInitials(t.name)}</div>
                            <span style={{ fontSize: 13, color: "#0B2545", fontWeight: 500 }}>{t.name}</span>
                            <span style={styles.badge("green")}>Allocated</span>
                        </div>
                        ) : null;
                    })}
                    </div>
                )}
                </div>
            </div>
            </>
        )}

          {/* ── TEACHERS VIEW ── */}
        {activeView === "teachers" && (
            <div style={styles.card}>
            <div style={styles.cardTitle}>All Faculty Members</div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                <tr style={{ borderBottom: "2px solid #E2E8F0" }}>
                    {["Name", "Department", "Designation", "Status", "Availability", "Duties Today", "Substitute"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                    ))}
                </tr>
                </thead>
                <tbody>
                {teachers.map((t) => (
                    <tr key={t.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                    <td style={{ padding: "10px 12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ ...styles.teacherAvatar(avatarColor(t.id)), width: 30, height: 30, fontSize: 11 }}>{avatarInitials(t.name)}</div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{t.name}</span>
                        </div>
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 13, color: "#64748B" }}>{t.dept}</td>
                    <td style={{ padding: "10px 12px", fontSize: 13, color: "#64748B" }}>{t.designation}</td>
                    <td style={{ padding: "10px 12px" }}>
                        <span style={styles.badge(t.status === "present" ? "green" : "red")}>{t.status === "present" ? "Present" : "Absent"}</span>
                    </td>
                    <td style={{ padding: "10px 12px" }}>
                        <span style={styles.badge(t.availability === "free" ? "green" : t.availability === "busy" ? "yellow" : "red")}>
                        {t.availability.charAt(0).toUpperCase() + t.availability.slice(1)}
                        </span>
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 13 }}>
                        {t.duties.length > 0 ? <span style={styles.badge("navy")}>{t.duties.length} assigned</span> : <span style={{ color: "#94A3B8" }}>None</span>}
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 13, color: "#64748B" }}>{t.substitute || "—"}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        )}

          {/* ── ACTIVITY LOG ── */}
        {activeView === "reports" && (
            <div style={styles.card}>
            <div style={styles.cardTitle}>📊 Activity Log – Duty Allocations</div>
            {examCellLog.length === 0 ? (
                <div style={styles.emptyState}>No duty allocations made yet. Go to Duty Allocation to assign duties.</div>
            ) : (
                examCellLog.map((log) => (
                <div key={log.id} style={{ padding: "12px 14px", borderRadius: 8, background: "#F8FAFC", border: "1px solid #E2E8F0", marginBottom: 8 }}>
                    <div style={{ fontSize: 13, color: "#0F172A", fontWeight: 500 }}>{log.message}</div>
                    <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 3 }}>{log.time}</div>
                </div>
                ))
            )}
            </div>
        )}
        </div>
    </div>
    </div>
);
}