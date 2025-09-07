// src/pages/StudentDashboard.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { getToken } from "../auth";

interface StudentProfile {
  id: number;
  name: string;
  email: string;
  mobile?: string;
}

interface Course {
  id: number;
  name: string;
  department: {
    id: number;
    name: string;
  };
}

interface Result {
  id: number;
  exam_id: number;
  student_id: number;
  marks_obtained: number;
}

interface Notification {
  title: string;
  message: string;
  created_at: string;
}

const StudentDashboard: React.FC = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

  const token = getToken();
  const headers = { Authorization: `Bearer ${token}` };

  const getUserIdFromToken = (): number | null => {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.sub?.split(":")[1]
        ? parseInt(payload.sub.split(":")[1])
        : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchEnrollments();
    fetchResults();
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    try {
      const studentId = getUserIdFromToken();
      if (!studentId) throw new Error("Invalid token or user ID not found.");
      const res = await axios.get(
        `http://localhost:8000/students/${studentId}`,
        { headers }
      );
      setProfile(res.data);
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  const fetchEnrollments = async () => {
    try {
      const studentId = getUserIdFromToken();
      if (!studentId) return;

      const res = await axios.get(
        `http://localhost:8000/enrollments/student/${studentId}`,
        { headers }
      );

      const myCourses = res.data.map((enroll: any) => enroll.course);
      setCourses(myCourses);
      setEnrollments(res.data);
    } catch (err) {
      console.error("Error fetching enrollments:", err);
    }
  };
const fetchResults = async () => {
  try {
    const studentId = getUserIdFromToken();
    if (!studentId) throw new Error("Invalid token or user ID not found.");

    const res = await axios.get(
      `http://localhost:8000/results/student/${studentId}`,
      { headers }
    );
    setResults(res.data);
  } catch (err) {
    console.error("Error fetching results:", err);
  }
};


const fetchNotifications = async () => {
  try {
    const res = await axios.get("http://localhost:8000/notifications/");
    setNotifications(res.data);
  } catch (err) {
    console.error("Error fetching notifications:", err);
  }
};


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-4">
      {/* Header Navbar */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-primary text-white rounded shadow-sm">
        <h2 className="mb-0">
          <i className="bi bi-person-circle me-2"></i> Student Dashboard
        </h2>
        <button onClick={handleLogout} className="btn btn-danger">
          <i className="bi bi-box-arrow-right me-1"></i> Logout
        </button>
      </div>

      <div className="row g-4">
        {/* Profile Card */}
        {profile && (
          <div className="col-lg-4">
            <div className="card border-0 shadow-lg h-100">
              <div className="card-header bg-info text-white fw-bold">
                <i className="bi bi-person-badge me-2"></i> Profile
              </div>
              <div className="card-body">
                <p className="mb-2"><strong>Name:</strong> {profile.name}</p>
                <p className="mb-2"><strong>Email:</strong> {profile.email}</p>
                <p><strong>Mobile:</strong> {profile.mobile || "N/A"}</p>
              </div>
            </div>
          </div>
        )}

        {/* Courses */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-lg h-100">
            <div className="card-header bg-success text-white fw-bold">
              <i className="bi bi-journal-bookmark me-2"></i> Enrolled Courses
            </div>
            <div className="card-body">
              {courses.length ? (
                <ul className="list-group list-group-flush">
                  {courses.map((course) => (
                    <li
                      className="list-group-item d-flex justify-content-between align-items-center"
                      key={course.id}
                    >
                      <span>
                        {course.name}{" "}
                        <span className="text-muted">
                          ({course.department.name})
                        </span>
                      </span>
                      <span className="badge bg-success rounded-pill">
                        Active
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="alert alert-warning mb-0">
                  No courses enrolled.
                </div>
              )}
            </div>
          </div>
        </div>

       
        {/* Results */}
<div className="col-lg-6">
  <div className="card border-0 shadow-lg h-100">
    <div className="card-header bg-primary text-white fw-bold">
      <i className="bi bi-bar-chart-line me-2"></i> Results
    </div>
    <div className="card-body">
      {results.length ? (
        <table className="table table-hover">
          <thead className="table-light">
            <tr>
              <th>Exam</th>
              <th>Marks</th>
            </tr>
          </thead>
          <tbody>
            {results.map((res) => (
              <tr key={res.id}>
                <td>{res.exam_id}</td>
                <td>
                  <span
                    className={`badge ${
                      res.marks_obtained >= 50 ? "bg-success" : "bg-danger"
                    }`}
                  >
                    {res.marks_obtained}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="alert alert-info mb-0">
          No results available.
        </div>
      )}
    </div>
  </div>
</div>


        {/* Notifications */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-lg h-100">
            <div className="card-header bg-warning fw-bold">
              <i className="bi bi-bell me-2"></i> Notifications
            </div>
            <div className="card-body">
              {notifications.length ? (
                <div className="list-group">
                  {notifications.map((note, index) => (
                    <div
                      key={index}
                      className="list-group-item list-group-item-action"
                    >
                      <div className="d-flex w-100 justify-content-between">
                        <h6 className="mb-1">{note.title}</h6>
                        <small className="text-muted">
                          {new Date(note.created_at).toLocaleString()}
                        </small>
                      </div>
                      <p className="mb-1">{note.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="alert alert-secondary mb-0">
                  No notifications.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
