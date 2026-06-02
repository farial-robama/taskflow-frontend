import axios from 'axios';

const apiClient = axios.create({
  baseURL:         process.env.NEXT_PUBLIC_API_URL,
  timeout:         10000,
  withCredentials: true,  // send cookies with every request
});

// REQUEST INTERCEPTOR: attach access token to every request
apiClient.interceptors.request.use((config) => {
  // Get token from Redux store or memory
  const token = getAccessToken();  // implement this
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// RESPONSE INTERCEPTOR: auto-refresh token on 401
let isRefreshing = false;
let failedQueue: any[] = [];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      
      try {
        const { data } = await apiClient.post('/auth/refresh');
        const newToken = data.data.accessToken;
        setAccessToken(newToken);  // update in Redux
        
        failedQueue.forEach((req) => req.resolve(newToken));
        failedQueue = [];
        
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        failedQueue.forEach((req) => req.reject(refreshError));
        failedQueue = [];
        // Redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;