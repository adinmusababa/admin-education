import apiClient from "./apiClient";

export interface Student {
  id: number;
  name: string;
  class: string;
  email: string;
  birthday: string;
}

export interface StudentStats {
  id: number;
  name: string;
  class: string;
  chapterScores: Record<string, number>;
}

export interface DashboardSummary {
  totalStudents: number;
  classCounts: Record<string, number>;
}

export interface AdminSummary {
  totalAdmins: number;
  admins: Array<{
    id: number;
    name: string;
  }>;
}

export const studentService = {
  async getStudents(): Promise<Student[]> {
    try {
      const response = await apiClient.get("/api/v1/users/mahasiswa");
      return response.data;
    } catch (error) {
      console.error("Get students error:", error);
      throw error;
    }
  },

  async getStudentSummary(): Promise<DashboardSummary> {
    try {
      const response = await apiClient.get("/api/v1/users/summary/students");
      return response.data;
    } catch (error) {
      console.error("Get student summary error:", error);
      throw error;
    }
  },

  async getAdminSummary(): Promise<AdminSummary> {
    try {
      const response = await apiClient.get("/api/v1/users/summary/admins");
      return response.data;
    } catch (error) {
      console.error("Get admin summary error:", error);
      throw error;
    }
  },

  async getStudentStats(): Promise<{ usersScores: StudentStats[] }> {
    try {
      const response = await apiClient.get(
        "/api/v1/user-chapters/summary/all-scores"
      );
      return response.data;
    } catch (error) {
      console.error("Get student stats error:", error);
      throw error;
    }
  },

  async deleteStudent(id: number): Promise<void> {
    try {
      await apiClient.delete(`/api/v1/users/${id}`);
    } catch (error) {
      console.error("Delete student error:", error);
      throw error;
    }
  },

  async updateStudent(
    id: number,
    studentData: Partial<Student>
  ): Promise<Student> {
    try {
      const response = await apiClient.put(
        `/api/v1/users/${id}`,
        studentData
      );
      return response.data;
    } catch (error) {
      console.error("Update student error:", error);
      throw error;
    }
  },
};
