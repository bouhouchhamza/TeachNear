import User from "../models/User.js";

export const createUser = async (userData) => {
  const existingUser = await User.findOne({ email: userData.email });

  if (existingUser) {
    throw new Error("Email already exists");
  }
  const user = new User(userData);
  await user.save();

  return user;
};
export const loginUser = async(email,password)=>{
    const user = await User.findOne({email}).select('+password')
    if(!user){
        throw new Error('Invalid email or password');
    }

    const isMatched = await user.comparePassword(password);
    if(!isMatched){
        throw new Error('Invalid email or password')
    }

    return user;
}
