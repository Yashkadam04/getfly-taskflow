import 'dotenv/config'; import express from 'express'; import cors from 'cors'; import mongoose from 'mongoose'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken';
const app=express(); app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'})); app.use(express.json());
const User=mongoose.model('User',new mongoose.Schema({name:{type:String,required:true},email:{type:String,unique:true,lowercase:true},password:{type:String,required:true}}));

const Task = mongoose.model('Task', new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,

  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },

  category: {
    type: String,
    enum: ['Study', 'Work', 'Personal', 'Projects'],
    default: 'Personal'
  },

  dueAt: Date,

  completed: {
    type: Boolean,
    default: false
  }
}, { timestamps: true }));

const auth=async(req,res,next)=>{try{const t=(req.headers.authorization||'').replace(/^Bearer /,'');const p=jwt.verify(t,process.env.JWT_SECRET);req.user=await User.findById(p.id).select('_id name email');if(!req.user)return res.status(401).json({message:'Unauthorized'});next()}catch{return res.status(401).json({message:'Unauthorized'})}};
const token=u=>jwt.sign({id:u._id},process.env.JWT_SECRET,{expiresIn:'7d'});
app.post('/api/auth/register',async(req,res)=>{try{const {name,email,password}=req.body;if(!name||!email||!password||password.length<8)return res.status(400).json({message:'Name, email and password (8+ characters) required'});const u=await User.create({name,email,password:await bcrypt.hash(password,12)});res.status(201).json({token:token(u),user:{id:u._id,name:u.name,email:u.email}})}catch{res.status(400).json({message:'Email may already be registered'})}});
app.post('/api/auth/login',async(req,res)=>{const u=await User.findOne({email:String(req.body.email||'').toLowerCase()});if(!u||!await bcrypt.compare(req.body.password||'',u.password))return res.status(401).json({message:'Invalid email or password'});res.json({token:token(u),user:{id:u._id,name:u.name,email:u.email}})});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email}}));
app.get('/api/tasks',auth,async(req,res)=>{const q={user:req.user._id};if(req.query.search)q.title={$regex:String(req.query.search).slice(0,80),$options:'i'};if(req.query.status==='completed')q.completed=true;if(['pending','overdue','upcoming'].includes(req.query.status))q.completed=false;if(req.query.status==='overdue')q.dueAt={$lt:new Date()};if(req.query.status==='upcoming')q.dueAt={$gte:new Date()};if(['Low','Medium','High'].includes(req.query.priority))q.priority=req.query.priority;res.json({tasks:await Task.find(q).sort({createdAt:-1})})});
app.post('/api/tasks',auth,async(req,res)=>{if(!String(req.body.title||'').trim())return res.status(400).json({message:'Title required'});const task=await Task.create({user:req.user._id,title:req.body.title.trim(),description:req.body.description||'',priority:req.body.priority||'Medium',category:req.body.category||'Personal',dueAt:req.body.dueAt||null});res.status(201).json({task})});
app.patch('/api/tasks/:id',auth,async(req,res)=>{const allowed={};for(const k of ['title','description','priority','category','dueAt','completed'])if(k in req.body)allowed[k]=req.body[k];const task=await Task.findOneAndUpdate({_id:req.params.id,user:req.user._id},allowed,{new:true,runValidators:true});if(!task)return res.status(404).json({message:'Task not found'});res.json({task})});
app.delete('/api/tasks/:id',auth,async(req,res)=>{const task=await Task.findOneAndDelete({_id:req.params.id,user:req.user._id});if(!task)return res.status(404).json({message:'Task not found'});res.json({message:'Deleted'})});
app.get('/api/profile',auth,(req,res)=>res.json({user:{name:req.user.name,email:req.user.email}}));
app.patch('/api/profile',auth,async(req,res)=>{const u=await User.findByIdAndUpdate(req.user._id,{name:req.body.name},{new:true});res.json({user:{name:u.name,email:u.email}})});
app.patch('/api/profile/password',auth,async(req,res)=>{const u=await User.findById(req.user._id);if(!await bcrypt.compare(req.body.currentPassword||'',u.password))return res.status(400).json({message:'Current password incorrect'});if((req.body.newPassword||'').length<8)return res.status(400).json({message:'New password must be at least 8 characters'});u.password=await bcrypt.hash(req.body.newPassword,12);await u.save();res.json({message:'Password updated'})});
mongoose.connect(process.env.MONGODB_URI).then(()=>app.listen(process.env.PORT||5000,()=>console.log('API running'))).catch(e=>{console.error(e);process.exit(1)});
