import mongoose from "mongoose";
import bcrypt from 'bcryptjs'
const userSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase: true,
            trim: true
        },
        password:{
            type:String,
            required: true,
            select:false
        },
        role:{
            type:String,
            enum:['client', 'technicien'],
            required: true,

        },
        availability:{
            type:Boolean,
            default: false
        },
        activeIntervention: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Intervention',
            default: null,
        },
        location:{
            type:{
                type: String,
                enum:['Point'],
            },
            coordinates:{
                type:[Number],
            },
        },
        positionUpdatedAt : {
            type: Date,
        },
    },
    {timestamps:true}
)

userSchema.pre('save', async function (){
    if(!this.isModified('password')){
        return
    }
    const salt = await bcrypt.genSalt(12);

    this.password = await bcrypt.hash(this.password,salt);
})
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password)
}

const User = mongoose.model('User', userSchema);

export default User;