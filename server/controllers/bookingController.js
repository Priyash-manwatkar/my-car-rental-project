import Booking from "../models/Booking.js"
import Car from "../models/Car.js"


// Function to check availablity of car for a given date
const checkAvailability = async (car, pickupDate, returnDate)=>{
  const bookings = await Booking.find({
    car,
    pickupDate: {$lte: returnDate},
    returnDate: {$gte: pickupDate}
  })
  // if bookings array returns anything that means there is already a booking for the given date, so car is not available


  return bookings.length === 0
  //true means car is available, false means already booked = booking overlapped
}

// API to check Availablity of Cars for given Dates and Location
export const checkAvailablilityOfCar = async (req, res)=>{
  try {
    const {location, pickupDate, returnDate} = req.body

    // fetch all available cars for the given location
    const cars = await Car.find({location, isAvaliable: true})

    // check car availablity for the given date range using promise
    const availableCarsPromises = cars.map(async (car)=>{
      const isAvailable = await checkAvailability(car._id, pickupDate, returnDate)
      return {...car._doc, isAvailable: isAvailable}
    })

    let availableCars = await Promise.all(availableCarsPromises);
    availableCars = availableCars.filter(car => car.isAvailable === true)

    res.json({success: true, availableCars})
    
  } catch (error) {
    console.log(error.message);
    res.json({success: false, message: error.message})
  }
}

// API to create Booking
export const createBooking = async (req, res)=>{
  try {
    const {_id} = req.user;
    const {car, pickupDate, returnDate} = req.body;

    const isAvailable = await checkAvailability(car, pickupDate, returnDate)
    if(!isAvailable){
      return res.json({success: false, message: 'Car is not available'})
    }

    const carData = await Car.findById(car)

    // calculate price based on pickupDate and returnDate
    const picked = new Date(pickupDate);
    const returned = new Date(returnDate);
    // const noOfDays = Math.ceil((returned - picked) / (  1000 * 60 * 60 * 24)) + 1; // adding 1 to include the return day
    const noOfDays = Math.ceil((returned - picked) / (  1000 * 60 * 60 * 24)); // adding 1 to include the return day
    const price = carData.pricePerDay * noOfDays;

    await Booking.create({car, owner: carData.owner, user: _id, pickupDate, returnDate, price})

    res.json({success: true, message: 'Booking created'})
  
  } catch (error) {
   console.log(error.message);
   res.json({success: false, message: error.message})
  } 
}

// API to list user Bookings
export const getUserBookings = async (req, res)=>{
  try {
    const {_id} = req.user;
    const bookings = await Booking.find({user: _id}).populate('car').sort({createdAt: -1})
    res.json({success: true, bookings})

  } catch (error) {
    console.log(error.message);
    res.json({success: false, message: error.message})
  }
}

// API to get owner bookings
export const getOwnerBookings = async (req, res)=>{
  try {
    if(req.user.role !== 'owner'){
      res.json({success: false, message: 'Unauthorized'})
    }
    const bookings = await Booking.find({owner: req.user._id}).populate('car user').select('-user.password').sort({createdAt: -1})
    res.json({success: true, bookings})

  } catch (error) {
    console.log(error.message);
    res.json({success: false, message: error.message})
  }
}


// API to change booking status
export const changeBookingStatus = async (req, res)=>{
  try {
    const {_id} = req.user;
    const {bookingId, newStatus} = req.body;

    console.log(bookingId, newStatus)

    const booking = await Booking.findById(bookingId);

    if(booking.owner.toString() !== _id.toString()){
      return res.json({success: false, message: 'Unauthorized'})
    }

    booking.status = newStatus;
    await booking.save()

    res.json({success: true, message: 'Status Updated'})
  } catch (error) {
    console.log(error.message);
    res.json({success: false, message: error.message})
  }
}