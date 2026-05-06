// import mongoose from "mongoose";

// const connectDB = async ()=>{
//   try {
//     mongoose.connection.on('connected', ()=> console.log('Database connected'))
//     await mongoose.connect(`${process.env.MONGODB_URI}/car-rental`)
//   } catch (error) {
//     console.log(error.message);
//   }
// }

// export default connectDB;
 import mongoose from "mongoose";

 const connectDb=async ()=>{
    try {
      mongoose.connection.on("connected",()=>{
        console.log("Database Connected")
      })
       await  mongoose.connect(`${process.env.MONGODB_URI}/rentalCar`)
    } 
    catch (error) {
        console.log(error.message)
        
    }
 }
 export default connectDb; 