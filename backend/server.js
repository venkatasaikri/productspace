const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const assignmentRoutes = require('./routes/assignments'); 
require('dotenv').config();

const app = express();


app.use(express.json());
app.use(cors());


mongoose.connect('mongodb+srv://analavishnu4_db_user:10dNfPgk8YQiGIqI@krishna.6yy2ndb.mongodb.net/?appName=krishna')
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch(err => console.log(" DB Connection Error:", err));


const authRoutes = require('./routes/auth');
const sheetRoutes = require('./routes/timesheets');


app.use('/api/auth', authRoutes);
app.use('/api/sheet', sheetRoutes);
app.use('/api/assignments', assignmentRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on Port ${PORT}`));