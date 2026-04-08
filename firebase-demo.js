// Demo Mock Auth - Any email/password works (no Firebase storage)
export async function mockLogin(email, password, role) {
  // Mock validation (any input works)
  if (!email || !password || !role) {
    throw new Error('Please enter email, password, and select role.');
  }

  // Mock user response (mimics backend format)
  const mockUser = {
    uid: 'demo-' + Date.now(),
    email,
    name: email.split('@')[0].replace(/[^a-zA-Z]/g, '') || 'Demo User',
    user_type: role === 'Patient' ? 'User' : role // backend compatibility
  };

  // Store in sessionStorage immediately
  sessionStorage.setItem('user', JSON.stringify(mockUser));
  sessionStorage.setItem('currentUser', JSON.stringify(mockUser));
  sessionStorage.setItem('userRole', role);

  return {
    user: mockUser,
    role
  };
}

export async function mockSignup(email, password, name, role) {
  // Mock - just redirect to login
  sessionStorage.setItem('signupRole', role);
  sessionStorage.setItem('signupEmail', email);
  return { success: true, message: 'Demo account ready! Login now.' };
}

export function logout() {
  sessionStorage.clear();
  localStorage.clear();
}
