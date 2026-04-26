export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoggedInUser {
  token: string;
  userId: string;
  email: string;
  username: string;
  userRole: string;
  firstName: string | null;
  lastName: string | null;
  message: string;
  mobileNo: string | null;
  district: string | null;
  mandal: string | null;
}

export interface ApiResponse<T> {
  data: T;
  code: number;
  message: string;
  success: boolean;
  timestamp: string;
}
