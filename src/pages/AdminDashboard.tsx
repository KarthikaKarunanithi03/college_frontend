// src/pages/AdminDashboard.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { getToken } from "../auth";
import { Modal, Button, Card } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

interface Student {
  id: number;
  name: string;
  email: string;
  mobile?: string;
}

interface Faculty {
  id: number;
  name: string;
  email: string;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  created_at: string;
}

interface Assignment {
  id: number;
  student_id: number;
  student_name: string;
  faculty_id: number;
  faculty_name: string;
  created_at: string;
}

const AdminDashboard: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedFaculties, setSelectedFaculties] = useState<{ [studentId: number]: number }>({});
  const [facultyForm, setFacultyForm] = useState({ name: "", email: "", password: "" });
  const [notificationForm, setNotificationForm] = useState({ title: "", message: "" });

  // Modals
  const [showFacultyModal, setShowFacultyModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);

  const token = getToken();
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchStudents();
    fetchFaculties();
    fetchNotifications();
    fetchAssignments();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:8000/admin/students", { headers });
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchFaculties = async () => {
    try {
      const res = await axios.get("http://localhost:8000/faculty/", { headers });
      setFaculties(res.data);
    } catch (err) {
      console.error("Error fetching faculties:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get("http://localhost:8000/notifications/", { headers });
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const response = await axios.get("http://localhost:8000/admin/student-assignments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const assignmentsWithTime = response.data.map((a: any) => ({
        ...a,
        created_at: new Date().toISOString(), // frontend-generated
      }));

      setAssignments(assignmentsWithTime);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  const assignFaculty = async (studentId: number, facultyId: number) => {
    try {
      const token = localStorage.getItem("token");

      const payload = {
        student_id: Number(studentId),
        faculty_id: Number(facultyId),
      };

      await axios.post("http://localhost:8000/admin/assign-faculty", payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      fetchAssignments();
      alert("Faculty assigned successfully!");
    } catch (err: any) {
      console.error("Error assigning faculty:", err);
      if (err.response) {
        console.error("Server response:", err.response.data);
      }
      alert("Error assigning faculty");
    }
  };

  const createFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8000/faculty/", facultyForm, { headers });
      alert("Faculty added successfully!");
      setFacultyForm({ name: "", email: "", password: "" });
      fetchFaculties();
      setShowFacultyModal(false);
    } catch (err: any) {
      console.error("Error creating faculty:", err);
      alert(err.response?.data?.detail || "Error creating faculty");
    }
  };

  const createNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8000/admin/notifications/", notificationForm, { headers });
      alert("Notification sent successfully!");
      setNotificationForm({ title: "", message: "" });
      fetchNotifications();
      setShowNotificationModal(false);
    } catch (err: any) {
      console.error("Error sending notification:", err);
      alert(err.response?.data?.detail || "Error sending notification");
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await axios.delete(`http://localhost:8000/admin/notifications/${id}`, { headers });
      fetchNotifications();
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-primary text-white rounded shadow-sm">
        <h2 className="mb-0">
          <i className="bi bi-speedometer2 me-2"></i> Admin Dashboard
        </h2>
        <button onClick={handleLogout} className="btn btn-danger">
          <i className="bi bi-box-arrow-right me-1"></i> Logout
        </button>
      </div>

      {/* Actions */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <Button variant="success" onClick={() => setShowFacultyModal(true)}>
          <i className="bi bi-person-plus-fill me-1"></i> Add Faculty
        </Button>
        <Button variant="info" onClick={() => setShowNotificationModal(true)}>
          <i className="bi bi-bell-fill me-1"></i> Add Notification
        </Button>
      </div>

      {/* Row layout for content */}
      <div className="row g-4">
        {/* Assign Faculty Section */}
        <div className="col-lg-6">
          <Card className="shadow-sm">
            <Card.Header className="bg-dark text-white fw-bold">
              <i className="bi bi-people-fill me-2"></i> Assign Faculty to Students
            </Card.Header>
            <Card.Body>
              {students.length ? (
                <div className="table-responsive">
                  <table className="table table-striped table-bordered align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Mobile</th>
                        <th>Assign Faculty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student.id}>
                          <td>{student.name}</td>
                          <td>{student.email}</td>
                          <td>{student.mobile || "N/A"}</td>
                          <td className="d-flex">
                            <select
                              className="form-select me-2"
                              value={selectedFaculties[student.id] || ""}
                              onChange={(e) =>
                                setSelectedFaculties({
                                  ...selectedFaculties,
                                  [student.id]: Number(e.target.value),
                                })
                              }
                            >
                              <option value="" disabled>
                                Select Faculty
                              </option>
                              {faculties.map((faculty) => (
                                <option key={faculty.id} value={faculty.id}>
                                  {faculty.name}
                                </option>
                              ))}
                            </select>
                            <button
                              className="btn btn-sm btn-primary"
                              disabled={!selectedFaculties[student.id]}
                              onClick={() => {
                                assignFaculty(student.id, selectedFaculties[student.id]);
                                setSelectedFaculties({ ...selectedFaculties, [student.id]: 0 });
                              }}
                            >
                              Save
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="alert alert-warning">No students found.</div>
              )}
            </Card.Body>
          </Card>
        </div>

        {/* Assignments Section */}
        <div className="col-lg-6">
          <Card className="shadow-sm">
            <Card.Header className="bg-secondary text-white fw-bold">
              <i className="bi bi-journal-text me-2"></i> Student-Faculty Assignments
            </Card.Header>
            <Card.Body>
              {assignments.length ? (
                <div className="table-responsive">
                  <table className="table table-striped table-bordered align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th>Student</th>
                        <th>Faculty</th>
                        <th>Assigned At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map((a) => (
                        <tr key={a.id}>
                          <td>{a.student_name}</td>
                          <td>{a.faculty_name}</td>
                          <td>{new Date(a.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="alert alert-secondary">No assignments yet.</div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="mt-4">
        <Card className="shadow-sm">
          <Card.Header className="bg-info text-white fw-bold">
            <i className="bi bi-bell-fill me-2"></i> All Notifications
          </Card.Header>
          <Card.Body>
            {notifications.length ? (
              <div className="table-responsive">
                <table className="table table-striped table-bordered align-middle">
                  <thead className="table-dark">
                    <tr>
                      <th>Title</th>
                      <th>Message</th>
                      <th>Created At</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notifications.map((n) => (
                      <tr key={n.id}>
                        <td>{n.title}</td>
                        <td>{n.message}</td>
                        <td>{new Date(n.created_at).toLocaleString()}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteNotification(n.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="alert alert-secondary">No notifications yet.</div>
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Faculty & Notification Modals (unchanged) */}
      {/* Faculty Modal */}
      <Modal show={showFacultyModal} onHide={() => setShowFacultyModal(false)}>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add Faculty</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={createFaculty}>
            <div className="mb-2">
              <input
                type="text"
                className="form-control"
                placeholder="Name"
                value={facultyForm.name}
                onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                required
              />
            </div>
            <div className="mb-2">
              <input
                type="email"
                className="form-control"
                placeholder="Email"
                value={facultyForm.email}
                onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                required
              />
            </div>
            <div className="mb-2">
              <input
                type="password"
                className="form-control"
                placeholder="Password"
                value={facultyForm.password}
                onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })}
                required
              />
            </div>
            <Button variant="success" type="submit" className="w-100">
              Add Faculty
            </Button>
          </form>
        </Modal.Body>
      </Modal>

      {/* Notification Modal */}
      <Modal show={showNotificationModal} onHide={() => setShowNotificationModal(false)}>
        <Modal.Header closeButton className="bg-info text-white">
          <Modal.Title>Add Notification</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={createNotification}>
            <div className="mb-2">
              <input
                type="text"
                className="form-control"
                placeholder="Title"
                value={notificationForm.title}
                onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
                required
              />
            </div>
            <div className="mb-2">
              <textarea
                className="form-control"
                placeholder="Message"
                value={notificationForm.message}
                onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })}
                required
              />
            </div>
            <Button variant="info" type="submit" className="w-100">
              Send Notification
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
