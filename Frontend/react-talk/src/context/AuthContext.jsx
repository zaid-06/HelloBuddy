import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // 🧠 Step 1: App load hone par localStorage se user wapas le aao
  console.log(" before in effec");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    console.log("in effec");
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);
  console.log("authe ", user);

  // 🧠 Step 2: Jab bhi user badle, localStorage me save k_aro
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
