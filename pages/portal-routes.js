export const ROLE_NAV_ITEMS = {
  admin: {
    title: "GuruRizz Admin",
    items: [
      { href: "dashboard.html", label: "Dashboard", icon: "🏠" },
      { href: "students.html", label: "Students", icon: "🎓" },
      { href: "courses.html", label: "Courses", icon: "📚" },
      { href: "attendance.html", label: "Attendance", icon: "📅" },
      { href: "fees.html", label: "Fees", icon: "💰" },
      { href: "upload.html", label: "Upload", icon: "📤" },
      { href: "schedule.html", label: "Schedule", icon: "🗓️" },
      { href: "send-message.html", label: "Messages", icon: "📢" },
      { href: "post-marks.html", label: "Marks", icon: "📝" },
    ],
  },
  student: {
    title: "GuruRizz Student",
    items: [
      { href: "dashboard.html", label: "Dashboard", icon: "🏠" },
      { href: "schedule.html", label: "Schedule", icon: "🗓️" },
      { href: "attendance.html", label: "Attendance", icon: "📅" },
      { href: "messages.html", label: "Messages", icon: "✉️" },
      { href: "my-grades.html", label: "Grades", icon: "📈" },
    ],
  },
  parent: {
    title: "GuruRizz Parent",
    items: [
      { href: "dashboard.html", label: "Child Report", icon: "📊" },
      { href: "attendance.html", label: "Attendance", icon: "📅" },
      { href: "my-grades.html", label: "Grades", icon: "📈" },
      { href: "notifications.html", label: "Inbox", icon: "📨" },
    ],
  },
};

export const ACTIVE_ALIAS = {
  admin: {
    "report.html": "attendance.html",
  },
  student: {},
  parent: {},
};
