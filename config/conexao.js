import mongoose from "mongoose";
import 'dotenv/config';

const url = process.env.MONGODB_URI;
const conexao = await mongoose.connect(url);

export default conexao;