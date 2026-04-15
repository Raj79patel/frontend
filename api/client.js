import axios from 'axios';

const apiClient = axios.create({
  // Yahan humne aapka naya IP address daal diya hai
  baseURL: 'http://10.145.131.24:5000/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;