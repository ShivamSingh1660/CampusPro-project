export interface User {
  id: string
  name: string
  email: string
  phone?: string
  setupCompleted: boolean
}

// Dummy delay helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export interface RegisterInput {
  name?: string
  email: string
  phone?: string
  password?: string
}

export interface LoginInput {
  email: string
  password?: string
  rememberMe?: boolean
}

export interface ResetPasswordInput {
  password: string
  otp: string
}

export interface ProfileSetupInput {
  name?: string
  college?: string
  degree?: string
  branch?: string
  gradYear?: string
  cgpa?: string
  skills?: string
  preferredRole?: string
  preferredLocation?: string
}

export const authApi = {
  async register(data: RegisterInput) {
    void data
    await delay(1000)
    // Simulate successful registration
    return { success: true, message: "OTP sent successfully" }
  },

  async login(data: LoginInput) {
    await delay(1000)
    // Simulate check if setup is completed or not
    const isNewUser = data.email === "new@example.com"
    return {
      success: true,
      user: {
        id: "123",
        name: "Alex Student",
        email: data.email,
        setupCompleted: !isNewUser,
      },
      token: "dummy-token-123",
    }
  },

  async sendOtp(data: { phone: string }) {
    void data
    await delay(800)
    return { success: true, message: "OTP sent" }
  },

  async verifyOtp(data: { otp: string; phone?: string }) {
    await delay(1000)
    if (data.otp !== "123456") {
      throw new Error("Invalid OTP code. Use 123456 for testing.")
    }
    return { success: true, message: "Phone verified successfully" }
  },

  async forgotPassword(data: { identifier: string }) {
    void data
    await delay(1000)
    return { success: true, message: "Reset code sent" }
  },

  async resetPassword(data: ResetPasswordInput) {
    void data
    await delay(1000)
    return { success: true, message: "Password reset successful" }
  },
  
  async updateProfile(data: ProfileSetupInput) {
    void data
    await delay(1500)
    return { success: true, message: "Profile updated" }
  }
}
