import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    timeout:10000,
    headers:{
        'Content-Type':'application/json',
    },
});
api.interceptors.request.use(
    (config)=>{
        const token = sessionStorage.getItem('token');

        if(token){
            config.headers.Authorization = `Bearer ${token}`
        }
        return config;
    },
    (error)=>{
        return Promise.reject(error);
    }
)

api.interceptors.response.use(
    (response) =>{
        return response;
    },
    (error)=>{
        const status = error.response?.status;
        const requestUrl = error.config?.url;

        if(
            status === 401 &&
            !requestUrl?.includes('/auth/login')
        ){
            window.dispatchEvent(new Event('auth:unauthorized'));
        }
        return Promise.reject(error);
    }
)
export default api;