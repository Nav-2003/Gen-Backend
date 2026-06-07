import mongoose from "mongoose";

const BuildOverviewSchema = new mongoose.Schema({
  status: { type: String, default: "",},
  summary: {type: String, default: "",},
  overallIssue: {type: String,default: "",},
}, { _id: false });

const PipelineStageSchema = new mongoose.Schema({
  stageName: {type: String, default: "",},
  status: {type: String,default: "",},
  briefInfo: { type: String, default: "", },
}, { _id: false });

const RootCauseSchema = new mongoose.Schema({
  stageName: { type: String, default: "",},
  cause: { type: String, default: "",},
}, { _id: false });

const PossibleSolutionSchema = new mongoose.Schema({
  stageName: {type: String,default: "",},
  solutions: { type: [String], default: [],},
}, { _id: false });

const BuildAnalysisSchema = new mongoose.Schema(
  {  
    email: {type: String, default: null,}, 
    keyPrefix: {type: String,default: null,},
    build:{type:String},
    job:{type:String},
    buildOverview: {type: BuildOverviewSchema,required: true,},
    pipelineStages: {type: [PipelineStageSchema],default: [],},
    rootCause: {type: [RootCauseSchema],default: [],},
    possibleSolution: {type: [PossibleSolutionSchema], default: [],},
    improvedPipeline: {type: String,default: "",},
  },
  {
    timestamps: true,
  }
);

export const BuildAnalysis = mongoose.model("BuildAnalysis",BuildAnalysisSchema);