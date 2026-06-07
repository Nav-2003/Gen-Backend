import express from "express";
import bcrypt from "bcrypt";
import { UserDb } from "./DB/db_token_info.js";

const router = express.Router();

router.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    const existingUser = await UserDb.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await UserDb.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});

export default router;