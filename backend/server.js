const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();

app.use(cors());
app.use(express.json());

/* ================= USERS ================= */
const users = [
  { email: "admin@med.com", password: "123", role: "admin" },
  { email: "git --version", password: "123", role: "doctor" },
  { email: "patient@med.com", password: "123", role: "patient" },
  { email: "reception@med.com", password: "123", role: "receptionist" }
];

/* ================= OTP STORE ================= */
const otpStore = {};

/* ================= MAIL CONFIG ================= */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/* ================= DB CONNECT ================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });

/* ================= SCHEMAS ================= */
const patientSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true
    },
    gender: String,
    phone: String,
    email: String,
    diagnosis: String,
    status: {
      type: String,
      default: "Active"
    },
    lastVisit: String,
    nextAppointment: String,
    history: {
      type: Array,
      default: []
    }
  },
  { timestamps: true }
);

const doctorSchema = new mongoose.Schema(
  {
    doctorId: {
      type: String,
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: true
    },
    specialization: {
      type: String,
      required: true
    },
    phone: String,
    email: String,
    department: String,
    availability: String,
    experience: Number,
    status: {
      type: String,
      default: "Active"
    }
  },
  { timestamps: true }
);

const Patient = mongoose.model("Patient", patientSchema);
const Doctor = mongoose.model("Doctor", doctorSchema);

/* ================= DEFAULT DATA ================= */
const defaultPatients = [
  {
    patientId: "P001",
    name: "Sarah Johnson",
    age: 45,
    gender: "Female",
    phone: "+1 (555) 123-4567",
    email: "sarah.j@email.com",
    diagnosis: "Hypertension",
    status: "Active",
    lastVisit: "2026-01-05",
    nextAppointment: "2026-01-15",
    history: []
  },
  {
    patientId: "P002",
    name: "Emilly Wathson",
    age: 24,
    gender: "Female",
    phone: "+1 (555) 333-4567",
    email: "emilly.w@email.com",
    diagnosis: "Hypertension",
    status: "Active",
    lastVisit: "2026-01-05",
    nextAppointment: "2026-01-15",
    history: []
  },
  {
    patientId: "P003",
    name: "Chris Evan",
    age: 45,
    gender: "Male",
    phone: "+1 (555) 123-4567",
    email: "chris@email.com",
    diagnosis: "Hypertension",
    status: "Active",
    lastVisit: "2026-01-05",
    nextAppointment: "2026-01-15",
    history: []
  },
  {
    patientId: "P004",
    name: "Robert Downey Jr",
    age: 45,
    gender: "Male",
    phone: "+1 (555) 123-4567",
    email: "robert@email.com",
    diagnosis: "Hypertension",
    status: "Active",
    lastVisit: "2026-01-05",
    nextAppointment: "2026-01-15",
    history: []
  },
  {
    patientId: "P005",
    name: "Steve Romanoff",
    age: 45,
    gender: "Female",
    phone: "+1 (555) 123-4567",
    email: "steve@email.com",
    diagnosis: "Hypertension",
    status: "Active",
    lastVisit: "2026-01-05",
    nextAppointment: "2026-01-15",
    history: []
  },
  {
    patientId: "P006",
    name: "Nick Jossef",
    age: 45,
    gender: "Male",
    phone: "+1 (555) 123-4567",
    email: "nick@email.com",
    diagnosis: "Hypertension",
    status: "Active",
    lastVisit: "2026-01-05",
    nextAppointment: "2026-01-15",
    history: []
  }
];

const defaultDoctors = [
  {
    doctorId: "D001",
    name: "Dr. John Smith",
    specialization: "Cardiologist",
    phone: "+1 (555) 111-2222",
    email: "john.smith@hospital.com",
    department: "Cardiology",
    availability: "Mon-Fri 10AM-4PM",
    experience: 10,
    status: "Active"
  },
  {
    doctorId: "D002",
    name: "Dr. Emma Watson",
    specialization: "Neurologist",
    phone: "+1 (555) 222-3333",
    email: "emma.watson@hospital.com",
    department: "Neurology",
    availability: "Mon-Sat 11AM-5PM",
    experience: 8,
    status: "Active"
  },
  {
    doctorId: "D003",
    name: "Dr. Chris Hemsworth",
    specialization: "Orthopedic",
    phone: "+1 (555) 444-5555",
    email: "chris.h@hospital.com",
    department: "Orthopedics",
    availability: "Tue-Sat 9AM-3PM",
    experience: 12,
    status: "Active"
  }
];

/* ================= SEED DEFAULT DATA ================= */
async function seedData() {
  try {
    const patientCount = await Patient.countDocuments();
    if (patientCount === 0) {
      await Patient.insertMany(defaultPatients);
      console.log("Default patients inserted");
    }

    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany(defaultDoctors);
      console.log("Default doctors inserted");
    }
  } catch (error) {
    console.log("Seeding error:", error.message);
  }
}

mongoose.connection.once("open", async () => {
  await seedData();
});

/* ================= OTP GENERATOR ================= */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/* ================= TEST ROUTE ================= */
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

/* ================= LOGIN ROUTE ================= */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const otp = generateOTP();

    otpStore[email] = {
      otp,
      role: user.role,
      expires: Date.now() + 5 * 60 * 1000
    };

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "MedPulse Login OTP",
      text: `Your OTP is ${otp}. It will expire in 5 minutes.`
    });

    console.log("OTP sent:", otp);

    res.json({
      success: true,
      otpRequired: true
    });
  } catch (err) {
    console.error("EMAIL ERROR:", err);

    res.status(500).json({
      success: false,
      message: "OTP send failed"
    });
  }
});

/* ================= VERIFY OTP ================= */
app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  const record = otpStore[email];

  if (!record) {
    return res.json({ success: false, message: "No OTP found" });
  }

  if (Date.now() > record.expires) {
    delete otpStore[email];
    return res.json({ success: false, message: "OTP expired" });
  }

  if (record.otp !== otp) {
    return res.json({ success: false, message: "Invalid OTP" });
  }

  const role = record.role;
  delete otpStore[email];

  res.json({
    success: true,
    role
  });
});

/* ================= PATIENT ROUTES ================= */

// GET all patients
app.get("/api/patients", async (req, res) => {
  try {
    const patients = await Patient.find();
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET one patient
app.get("/api/patients/:id", async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD patient
app.post("/api/patients", async (req, res) => {
  try {
    const patient = new Patient(req.body);
    const savedPatient = await patient.save();
    res.status(201).json(savedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE patient
app.put("/api/patients/:id", async (req, res) => {
  try {
    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedPatient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(updatedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE patient
app.delete("/api/patients/:id", async (req, res) => {
  try {
    const deletedPatient = await Patient.findByIdAndDelete(req.params.id);

    if (!deletedPatient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({ message: "Patient deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= DOCTOR ROUTES ================= */

// GET all doctors
app.get("/api/doctors", async (req, res) => {
  try {
    const doctors = await Doctor.find();
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET one doctor
app.get("/api/doctors/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD doctor
app.post("/api/doctors", async (req, res) => {
  try {
    const doctor = new Doctor(req.body);
    const savedDoctor = await doctor.save();
    res.status(201).json(savedDoctor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE doctor
app.put("/api/doctors/:id", async (req, res) => {
  try {
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json(updatedDoctor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE doctor
app.delete("/api/doctors/:id", async (req, res) => {
  try {
    const deletedDoctor = await Doctor.findByIdAndDelete(req.params.id);

    if (!deletedDoctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ message: "Doctor deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* ================= START SERVER ================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});