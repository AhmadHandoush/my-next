import { api } from '@/lib/api'

export const login = (credentials) =>
  api.login(credentials.email, credentials.password).then((res) => res)

export const loginWithGoogle = ({ idToken, fcmToken }) =>
  api.googleLogin(idToken, fcmToken).then((res) => res)

export const signup = (formData) =>
  api.signup(formData.firstName, formData.lastName, formData.email, formData.password).then((res) => res)
