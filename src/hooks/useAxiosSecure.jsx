import axios from "axios";
import { use, useEffect } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router";

const instance = axios.create({
  baseURL: "https://smart-deals-api-server-rouge.vercel.app",
});

const useAxiosSecure = () => {
  const { user, signOutUser } = use(AuthContext);
  const navigate = useNavigate();

  // set token in the header to all the api call using useAxiosSecure hook
  useEffect(() => {
    const requestInterceptor = instance.interceptors.request.use((config) => {
      console.log(config);
      const token = user.accessToken;
      if (token) {
        config.headers.authorization = `Bearer ${token}`;
      }
      return config;
    });

    // response interceptor
    const responseInterceptor = instance.interceptors.response.use(
      (res) => {
        return res;
      },
      (err) => {
        console.log("error inside the response interceptor", err);
        const status = err.status;
        if (status === 401 || status === 403) {
          signOutUser().then(() => {
            // navigate user to the login page
            navigate("/register");
          });
        }
      }
    );

    return () => {
      instance.interceptors.request.eject(requestInterceptor);
      instance.interceptors.response.eject(responseInterceptor);
    };
  }, [user, signOutUser, navigate]);

  return instance;
};

export default useAxiosSecure;
