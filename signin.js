import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {UserDb} from "./DB/db_token_info.js";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;
    const user = await UserDb.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email"
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password"
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.status(200).json({
      success: true,
      token,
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