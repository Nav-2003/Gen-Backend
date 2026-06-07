import mongoose from "mongoose";

const ApiKeySchema = new mongoose.Schema(
  {
    email: { type: String,default: null,},
    name: {type: String,required: true,default: null,},
    keyPrefix: { type: String,required: true, default: null,},
    keyHash: {type: String,required: true,default: null,},
    jenkinsUsername: {type: String,},
    jenkinsToken: {type: String,},
    jenkinsUrl: {type: String,},
    isActive: {type: Boolean,default: true,},
    lastUsedAt: {type: Date,},
    iv: {type: String,default: null,},
  },
  {
    timestamps: true,
  },
);

const BuildLogSchema = new mongoose.Schema({
  automation_name: { type: String, index: true},
  build_number: { type: Number,},
  job_name: { type: String},
  status: {type: String, enum: ["SUCCESS", "FAILURE", "ABORTED", "UNSTABLE"],  default: "UNKNOWN"},
  success: { type: Boolean,default: false},
  fail: {type: Boolean, default: false},
  log:{type: String, required: true},
  timestamp: {type: Date,default: Date.now, index: true}
});

const UserSchema=new mongoose.Schema({
    name:{type:String},
    email:{type:String},
    password:{type:String}
})

export const ApiKey = mongoose.model("ApiKey", ApiKeySchema);
export const BuildLog= mongoose.model("BuildLog",BuildLogSchema);
export const UserDb=mongoose.model("UserInfoAi",UserSchema);


