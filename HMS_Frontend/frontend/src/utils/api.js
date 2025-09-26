import axios from 'axios'
const baseURL = "http://127.0.0.1:8000/api/"
const axiosInstance = axios.create(
    {
        baseURL :baseURL,
        headers : {
            'Content-Type' : 'application/json'
        }
    }
)
//Request Interceptors

axiosInstance.interceptors.request.use(
    function(config){
        console.log('request without auth headers==>',config);
        const accessToken = localStorage.getItem('accessToken')
        if(accessToken){
            config.headers['Authorization'] = `Bearer ${accessToken}`

        }
        return config
    },
    function(error) {
        return Promise.reject(error);
    }
)

//Response Interceptors

axiosInstance.interceptors.response.use(
    function(response){
        return response;
    },
    
    //Handle the failed responses
    async function(error){
        const originalRequest = error.config;
        
        // Only handle 401 errors and avoid infinite retry loops
        if(error.response?.status === 401 && !originalRequest.retry){
            originalRequest.retry = true;
            const refreshToken = localStorage.getItem('refreshToken');
            
            if(!refreshToken) {
                // No refresh token available, redirect to login
                localStorage.removeItem('accessToken');
                localStorage.removeItem('userInfo');
                window.location.href = '/login';
                return Promise.reject(error);
            }
            
            try{
                const response = await axiosInstance.post('/token/refresh/', {refresh: refreshToken});
                localStorage.setItem('accessToken', response.data.access);
                originalRequest.headers['Authorization'] = `Bearer ${response.data.access}`;
                return axiosInstance(originalRequest);
            } catch(refreshError) {
                // Refresh failed, clear all tokens and redirect
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('userInfo');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
)

export default axiosInstance