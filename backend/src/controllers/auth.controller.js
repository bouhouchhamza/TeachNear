import { loginUser } from "../services/auth.service.js";
import { generateToken } from "../services/token.service.js";

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await loginUser(email, password);
    const token = generateToken(user)
    return res.status(200).json({
        message:'Login successful',
        token: token,
        user:{
            id:user._id,
            name:user.name,
            email:user.email,
            role:user.role
        }
    })
  } catch (error) {
    return res.status(401).json({
        message:'Invalid email or password'
    })
  }
};
