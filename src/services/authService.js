
import api from './api'

let profileRequest
let profileController
let profileRequestId = 0

export default {
  googleLogin: (idToken) => api.post('/auth/google', { idToken }),
  me: () => {
    if (!profileRequest) {
      const requestId = ++profileRequestId
      profileController = new AbortController()
      profileRequest = api.get('/auth/me', { signal: profileController.signal }).finally(() => {
        if (profileRequestId === requestId) {
          profileRequest = null
          profileController = null
        }
      })
    }
    return profileRequest
  },
  clearProfileRequest: () => {
    profileRequestId += 1
    profileController?.abort()
    profileController = null
    profileRequest = null
  },
  logout: () => api.post('/auth/logout'),
}
