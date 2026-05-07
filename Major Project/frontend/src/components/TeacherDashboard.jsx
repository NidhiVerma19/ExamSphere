import { useState } from "react";
import styles from "./styles";

const AVATAR_COLORS = ["#0B2545","#1B3A6B","#2D5282","#1E5C3A","#7C3AED","#B45309","#DC2626","#0D5073"];

function avatarInitials(name) {
return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

export default function TeacherDashboard({ teacher, exams, onUpdateAvailability, onMarkNotifsRead, onLogout }) {
const [activeView, setActiveView] = useState("status");
const [showNotifs, setShowNotifs] = useState(false);
const [form, setForm] = useState({
    availability: teacher.availability || "free",
    fromTime: teacher.fromTime || "09:00",
    toTime: teacher.toTime || "17:00",
    substitute: teacher.substitute || "",
    notes: teacher.notes || "",
});
const [saved, setSaved] = useState(false);

const unreadCount = teacher.notifications?.filter((n) => !n.read).length || 0;
const myDuties = exams.filter((e) => e.allocated.includes(teacher.id));

function handleSave() {
    onUpdateAvailability(teacher.id, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
}

const navItems = [
    { id: "status", label: "My Availability", icon: "📅" },
    { id: "duties", label: "My Duties", icon: "📋" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
];

const availColors = { free: "#059669", busy: "#D97706", absent: "#DC2626" };

return (
    <div style={styles.appContainer}>
      {/* Sidebar */}
    <div style={styles.sidebar}>
        <div style={styles.sidebarLogo}>
        <p style={styles.sidebarLogoTitle}>ExamSphere</p>
        <p style={styles.sidebarLogoSub}>Teacher Portal</p>
        </div>

        {/* Teacher Profile in Sidebar */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#2D5282", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700 }}>
            {avatarInitials(teacher.name)}
            </div>
            <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{teacher.name}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)" }}>{teacher.dept} · {teacher.designation}</div>
            </div>
        </div>
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: availColors[teacher.availability] || "#059669" }}></div>
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", textTransform: "capitalize" }}>{teacher.availability}</span>
        </div>
        </div>

        <div style={styles.sidebarNav}>
        {navItems.map((item) => (
            <div key={item.id} style={{ ...styles.navItem(activeView === item.id), position: "relative" }} onClick={() => { setActiveView(item.id); if (item.id === "notifications") onMarkNotifsRead(teacher.id); }}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
            {item.id === "notifications" && unreadCount > 0 && (
                <span style={{ position: "absolute", right: 14, background: "#DC2626", color: "#fff", borderRadius: "50%", width: 18, height: 18, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{unreadCount}</span>
            )}
            </div>
        ))}
        </div>

        <div style={styles.sidebarFooter}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>KIT Kanpur · AKTU</div>
        <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
        </div>
    </div>

      {/* Main */}
    <div style={styles.mainContent}>
        {/* Top Bar */}
        <div style={styles.topBar}>
        <span style={styles.topBarTitle}>
            {navItems.find((n) => n.id === activeView)?.label}
        </span>
        <div style={styles.topBarRight}>
            <div style={styles.notifBell} onClick={() => { setActiveView("notifications"); onMarkNotifsRead(teacher.id); }}>
            🔔
            {unreadCount > 0 && <span style={styles.notifBadge}>{unreadCount}</span>}
            </div>
            <span style={{ fontSize: 13, color: "#64748B" }}>{teacher.name}</span>
        </div>
        </div>

        <div style={styles.pageBody}>
          {/* ── MY STATUS / AVAILABILITY ── */}
        {activeView === "status" && (
            <>
              {/* Quick Status Display */}
            <div style={{ ...styles.card, background: "#0B2545", color: "#fff", marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>Current Status</div>
                    <div style={{ fontSize: 22, fontWeight: 700, textTransform: "capitalize" }}>{teacher.availability}</div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
                    {teacher.fromTime} – {teacher.toTime}
                    </div>
                </div>
                <div style={{ width: 60, height: 60, borderRadius: "50%", background: availColors[teacher.availability] + "33", border: `3px solid ${availColors[teacher.availability]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>
                    {teacher.availability === "free" ? "✅" : teacher.availability === "busy" ? "⏳" : "❌"}
                </div>
                </div>
            </div>

              {/* Update Availability Form */}
            <div style={styles.card}>
                <div style={styles.cardTitle}>Update My Availability</div>

                {/* Availability Toggle */}
                <div style={styles.formGroup}>
                <label style={styles.label}>Availability Status</label>
                <div style={styles.availToggleGroup}>
                    {[
                    { val: "free", label: "✅ Free", color: "#059669" },
                    { val: "busy", label: "⏳ Busy", color: "#D97706" },
                    { val: "absent", label: "❌ Absent", color: "#DC2626" },
                    ].map((opt) => (
                    <button
                        key={opt.val}
                        style={styles.availBtn(form.availability === opt.val, opt.color)}
                        onClick={() => setForm({ ...form, availability: opt.val })}
                    >
                        {opt.label}
                    </button>
                    ))}
                </div>
                </div>

                <div style={styles.twoCol}>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Available From</label>
                    <input
                    type="time"
                    style={styles.input}
                    value={form.fromTime}
                    onChange={(e) => setForm({ ...form, fromTime: e.target.value })}
                    />
                </div>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Available Till</label>
                    <input
                    type="time"
                    style={styles.input}
                    value={form.toTime}
                    onChange={(e) => setForm({ ...form, toTime: e.target.value })}
                    />
                </div>
                </div>

                {(form.availability === "absent" || form.availability === "busy") && (
                <div style={styles.formGroup}>
                    <label style={styles.label}>Substitute Name <span style={{ color: "#94A3B8", fontWeight: 400 }}>(if applicable)</span></label>
                    <input
                    style={styles.input}
                    placeholder="Enter substitute teacher's name..."
                    value={form.substitute}
                    onChange={(e) => setForm({ ...form, substitute: e.target.value })}
                    />
                </div>
                )}

                <div style={styles.formGroup}>
                <label style={styles.label}>Short Note <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                <textarea
                    style={styles.textarea}
                    placeholder="Any additional information for the exam cell..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
                </div>

                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button style={styles.primaryBtn} onClick={handleSave}>
                    Save Availability
                </button>
                {saved && (
                    <span style={{ fontSize: 13, color: "#059669", fontWeight: 500 }}>✓ Saved successfully!</span>
                )}
                </div>
            </div>
            </>
        )}

          {/* ── MY DUTIES ── */}
        {activeView === "duties" && (
            <div style={styles.card}>
            <div style={styles.cardTitle}>📋 My Assigned Duties ({myDuties.length})</div>
            {myDuties.length === 0 ? (
                <div style={styles.emptyState}>No duties assigned yet. The exam cell will notify you when a duty is allocated.</div>
            ) : (
                myDuties.map((exam) => (
                <div key={exam.id} style={{ ...styles.examCard, borderLeft: "4px solid #0B2545" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#0B2545", marginBottom: 8 }}>{exam.subject}</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 13, color: "#64748B" }}>
                        <span>📅 {exam.date}</span>
                        <span>⏰ {exam.time} – {exam.endTime}</span>
                        <span>📍 {exam.venue}</span>
                        {exam.branch && <span>🎓 {exam.branch}</span>}
                        </div>
                    </div>
                    <span style={styles.badge("navy")}>Duty Assigned</span>
                    </div>
                    <div style={{ marginTop: 12, padding: "10px 12px", background: "#E8EEF7", borderRadius: 8, fontSize: 12, color: "#0B2545" }}>
                    ℹ️ Please report to the venue 15 minutes before the exam begins. Carry your ID card.
                    </div>
                </div>
                ))
            )}
            </div>
        )}

          {/* ── NOTIFICATIONS ── */}
        {activeView === "notifications" && (
            <div style={styles.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #E2E8F0" }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: "#0B2545" }}>
                🔔 Notifications {unreadCount > 0 && <span style={{ ...styles.badge("red"), marginLeft: 8 }}>{unreadCount} new</span>}
                </span>
            </div>
            {!teacher.notifications || teacher.notifications.length === 0 ? (
                <div style={styles.emptyState}>No notifications yet. You will be notified when exam cell assigns you a duty.</div>
            ) : (
                teacher.notifications.map((notif) => (
                <div key={notif.id} style={styles.notifItem(notif.read)}>
                    <div style={{ display: "flex", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>📢</span>
                    <div>
                        <div style={styles.notifMsg}>{notif.message}</div>
                        <div style={styles.notifTime}>{notif.time}</div>
                        {!notif.read && <span style={{ ...styles.badge("blue"), marginTop: 4, display: "inline-block" }}>New</span>}
                    </div>
                    </div>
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