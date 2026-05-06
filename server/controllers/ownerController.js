import imagekit from "../configs/imageKit.js";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js"
import User from "../models/User.js";
import fs from "fs";


//API to change Role of User
export const changeRoleToOwner = async (req, res) => {
  try {
    const { _id } = req.user;
    await User.findByIdAndUpdate(_id, { role: "owner" });
    console.log("changed role to owner")
    res.json({ success: true, message: "Now you can list cars" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

//API to list Car
export const addCar = async (req, res) => {
  try {
    const {_id} = req.user;
    let car = JSON.parse(req.body.carData);
    const imageFile = req.file

    // upload image to imagekit
    const fileBuffer = fs.readFileSync(imageFile.path)
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: '/cars'
    })

    console.log("response", response);

    // optimization through imagekit URL transformation
    var optimizedImageURL = imagekit.url({
      path: response.filePath,
      transformation: [
        {width: '1280'}, // Width resizing
        {quality: 'auto'}, //Auto compression
        {format: 'webp'} // Convert to modern format
      ]
    });

    // delete below
    console.log("optimizedImageURL", optimizedImageURL);
    // delete above

    const image = optimizedImageURL;
    await Car.create({...car, owner: _id, image})

    res.json({success: true, message: 'Car Added'})
    

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to list an Owner cars
export const getOwnerCars = async (req, res)=>{
  try {
    const {_id} = req.user;
    const cars = await Car.find({owner: _id})
    res.json({success: true, cars})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}

// API to Toggle car availability
export const toggleCarAvailability = async (req, res)=>{
  console.log('Toggling car availability')
  try {
    const {_id} = req.user;
    const {carId} = req.body
    const car = await Car.findById(carId)

    // Checking if car belongs to the user
    if(car.owner.toString() !== _id.toString()){
      return res.json({success: false, message: 'Unauthorized'})
    }

    car.isAvaliable = !car.isAvaliable;
    await car.save()

    res.json({success: true, message: 'Availability Toggeled'})

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}

// API to delete a car
export const deleteCar = async (req, res)=>{
  try {
    const {_id} = req.user;
    const {carId} = req.body
    const car = await Car.findById(carId)

    // Checking if car belongs to the user
    if(car.owner.toString() !== _id.toString()){
      return res.json({success: false, message: 'Unauthorized'})
    }

    car.owner = null;
    car.isAvaliable = false;
    await car.save()

    res.json({success: true, message: 'Car removed'})

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}

// API to get Dashboard data
export const getDashboardData = async (req, res)=>{
  try {
    const {_id, role} = req.user

    if(role !== 'owner'){
      return res.json({success: false, message: 'Unauthorized'})
    }

    const cars = await Car.find({owner: _id})

    // delete below
    const beforePopulapte = await Booking.find({owner: _id});
    console.log("before Populate", beforePopulapte);
    // delete above
    
    const bookings = await Booking.find({owner: _id}).populate('car').sort({createdAt: -1});
    
    // delete below
    console.log("after Populate", bookings);
    // delete above

    const pendingBookings = await Booking.find({owner: _id, status: 'pending'})
    const completedBookings = await Booking.find({owner: _id, status: 'confirmed'})

    // Calculate monthlyRevenue from bookings where status is confirmed
    const monthlyRevenue = bookings.slice().filter(booking => booking.status === 'confirmed').reduce((acc, booking)=> acc + booking.price, 0)

    const dashboardData = {
      totalCars: cars.length,
      totalBookings: bookings.length,
      pendingBookings: pendingBookings.length,
      completedBookings: completedBookings.length,
      recentBookings: bookings.slice(0,3),
      monthlyRevenue
    }

    res.json({success: true, dashboardData})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}


// API to update user image

export const updateUserImage = async (req, res) =>{
  try {
    const {_id} = req.user;

    const imageFile = req.file;

    // Upload imageto imagekit 
    const fileBuffer = fs.readFileSync(imageFile.path)
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: '/users'
    })

    // optimization through imagekit URL transformation
    var optimizedImageURL = imagekit.url({
      path: response.filePath,
      transformation: [
        {width: '400'}, // Width resizing
        {quality: 'auto'}, //Auto compression
        {format: 'webp'} // Convert to modern format
      ]
    });

    const image = optimizedImageURL;

    await User.findByIdAndUpdate(_id, {image});
    res.json({success: true, message: 'Image Updated'})

  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}