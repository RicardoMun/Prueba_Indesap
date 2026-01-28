import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.DB_URI;

  try {
    await mongoose.connect(uri);
    console.log("Conexión a MongoDB establecida correctamente");
  } catch (error) {
    console.error("Error al conectar con MongoDB:", error.message || error);
  }
}