import jwt from "jsonwebtoken";

export const generateToken = (user) => {
  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );
  return token;
};
export const verifyToken = (token)=>{
    const verifiedToken = jwt.verify(token,process.env.JWT_SECRET);
    return verifiedToken;
}