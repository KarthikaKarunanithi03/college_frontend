// src/pages/FacultyDashboard.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { getToken } from "../auth";

interface Course {
  id: number;
  name: string;
  department: {
    id: number;
    name: string;
  };
}

interface Result {
  exam_id: number;
  marks_obtained: number;
}

interface Student {
  id: number;
  name: string;
  email: string;
  mobile?: string;
  courses: Course[];
  results: Result[];
}

interface FacultyProfile {
  id: number;
  name: string;
  email: string;
  mobile?: string;
}

const FacultyDashboard: React.FC = () => {
  const [faculty, setFaculty] = useState<FacultyProfile | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const token = getToken();
  const headers = { Authorization: `Bearer ${token}` };

  // Fetch logged-in faculty profile
  const fetchFacultyProfile = async () => {
    try {
      if (!token) return;
      const res = await axios.get("http://localhost:8000/faculty/me", { headers });
      setFaculty(res.data);
    } catch (err) {
      console.error("Failed to fetch faculty profile. Please login again.", err);
    }
  };

  // Fetch all students with courses and results
  const fetchStudents = async () => {
    try {
      if (!token) return;
      const res = await axios.get("http://localhost:8000/faculty/students", { headers });

      const studentsData: Student[] = res.data.map((student: any) => ({
        ...student,
        courses: student.courses || [],
        results: student.results || [],
      }));

      setStudents(studentsData);
    } catch (err) {
      console.error("Failed to fetch students.", err);
    }
  };

  useEffect(() => {
    fetchFacultyProfile();
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-primary text-white rounded shadow-sm">
        <h2 className="mb-0">
          <i className="bi bi-person-circle me-2"></i> Faculty Dashboard
        </h2>
        <button onClick={handleLogout} className="btn btn-danger">
          <i className="bi bi-box-arrow-right me-1"></i> Logout
        </button>
      </div>

      <div className="row g-4 mb-4">
        {/* Faculty Profile */}
        {faculty && (
          <div className="col-lg-4">
            <div className="card border-0 shadow-lg h-100">
              <div className="card-header bg-info text-white fw-bold">
                <i className="bi bi-person-badge me-2"></i> Profile
              </div>
              <div className="card-body">
                <p><strong>Name:</strong> {faculty.name}</p>
                <p><strong>Email:</strong> {faculty.email}</p>
                <p><strong>Mobile:</strong> {faculty.mobile || "N/A"}</p>
              </div>
            </div>
          </div>
        )}

        {/* Students Section */}
        <div className="col-lg-8">
          {students.length ? (
            students.map((student) => (
              <div key={student.id} className="mb-4">
                <div className="card border-0 shadow-lg h-100">
                  <div className="card-header bg-success text-white fw-bold">
                    <i className="bi bi-person-badge me-2"></i> {student.name} ({student.email})
                  </div>
                  <div className="card-body">
                    <p><strong>Mobile:</strong> {student.mobile || "N/A"}</p>

                    {/* Enrolled Courses */}
                    <strong>Enrolled Courses:</strong>
                    {student.courses.length ? (
                      <ul className="mb-2">
                        {student.courses.map((course) => (
                          <li key={course.id}>
                            {course.name} <span className="text-muted">({course.department.name})</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-warning mb-2">No courses enrolled</p>
                    )}

                    {/* Exam Results */}
                    <strong>Exam Results:</strong>
                    {student.results.length ? (
                      <ul className="mb-0">
                        {student.results.map((result, idx) => (
                          <li key={idx}>
                            Exam {result.exam_id}:{" "}
                            <span className={result.marks_obtained >= 50 ? "text-success" : "text-danger"}>
                              {result.marks_obtained}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-secondary mb-0">No results available</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="alert alert-warning">No students found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
