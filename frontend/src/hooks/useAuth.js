import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

export const useAuth = () => {
    const context = useContext(AuthContext);
    if(!context) {
        throw new Error('ueAuth must be user within AuthProvider')
    }
    return context
};
