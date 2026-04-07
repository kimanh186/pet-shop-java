import axios from "axios";

const API_URL = "http://localhost:8080/api/auth";

const UserService = {
  getAll: async () => {
    const res = await axios.get(`${API_URL}/users`);
    return res.data;
  },

register: async (user) => {
  const params = new URLSearchParams();
  params.append("username", user.username);
  params.append("password", user.password);
  params.append("role", user.role || "USER");
  const res = await axios.post(`${API_URL}/register`, params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return res.data;
},

};

export default UserService;
